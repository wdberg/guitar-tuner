const {chromium}=require('playwright'); const C=require('./cases.js'); const fs=require('fs');
const BASE='http://localhost:8770/';
const results=[]; let fails=0;
function ok(name,cond,info){ results.push(`${cond?'PASS':'FAIL'} ${name}${info?' — '+info:''}`); if(!cond) fails++; }
(async()=>{
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
for(const [w,dev] of [[390,'phone'],[1024,'tablet']]){
 for(const [key,text] of Object.entries(C)){
  const c=await b.newContext({viewport:{width:w,height:844}}); await c.addInitScript(()=>localStorage.setItem('fw-guide-seen','1'));
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept('D-DU-UDU'));
  const tag=`${dev}/${key}`;
  try{
   await p.goto(BASE+'#library'); await p.waitForSelector('[data-id]'); await p.fill('#q','zach bryan'); await p.waitForTimeout(400);
   await p.click('[data-id="533"]'); await p.click('[data-ly="new"]'); await p.fill('#lyTxt',text); await p.click('[data-ly="totap"]');
   await p.waitForTimeout(250);
   const mode=await p.evaluate(()=>document.querySelector('#lyx .lysheet.edit')?'place':document.querySelector('#lyTxt')?'text':'?');
   if(key==='empty'){ ok(tag+' empty stays on paste',mode==='text'); await c.close(); continue; }
   ok(tag+' place mode',mode==='place',mode);
   // tap a word to add a chord
   const w1=await p.$('#lyx .lyw'); if(w1){ await w1.click(); await p.waitForTimeout(150); }
   await p.click('[data-ly="done"]'); await p.waitForSelector('.lysheet.play',{timeout:5000});
   // layout checks
   const lay=await p.evaluate(()=>{ const sc=document.getElementById('lyScroll'); const over=[...document.querySelectorAll('#lyx .lyline,#lyx .lysect')].filter(e=>e.scrollWidth>sc.clientWidth+2 && !e.closest('.lytabblk')).length;
     const emptyPre=[...document.querySelectorAll('#lyx .lymono')].filter(x=>x.offsetParent && /\n\s*$/.test(x.textContent)).length;
     const unknown=[...document.querySelectorAll('#lyx .lyline')].filter(l=>/\[[^\]]+\]/.test(l.textContent)).length; return {over,emptyPre,unknown}; });
   ok(tag+' no sideways overflow',lay.over===0,JSON.stringify(lay));
   ok(tag+' no raw [brackets] left in lines',lay.unknown===0);
   ok(tag+' no empty line under chord-only rows',lay.emptyPre===0);
   // hands-free stage
   await p.click('[data-lpa="stage"]'); await p.waitForSelector('#stgBody');
   const st=await p.evaluate(()=>({chords:document.querySelectorAll('.stg-ch').length,empty:!!document.querySelector('#stgBody .empty')}));
   const expectChords=key!=='lyricsOnly' || true;
   ok(tag+' stage shows something',st.chords>0||st.empty,JSON.stringify(st));
   if(st.chords>0){
     for(let i=0;i<12;i++) await p.click('[data-stg="+5"]');
     await p.click('#stgGo'); await p.waitForTimeout(2600);
     const run=await p.evaluate(()=>({on:document.getElementById('stgGo').textContent,beat:[...document.querySelectorAll('#stgBeats i')].some(x=>x.classList.contains('on')),lit:[...document.querySelectorAll('.stg-ch')].some(x=>x.classList.contains('on'))}));
     ok(tag+' stage plays with beat + lit chord',/Pause/.test(run.on)&&run.beat&&run.lit,JSON.stringify(run));
     await p.click('#stgBody'); await p.waitForTimeout(150);
     ok(tag+' tap pauses',/Play/.test(await p.textContent('#stgGo')));
     for(let i=0;i<5;i++) await p.click('[data-stg="next"]'); await p.click('[data-stg="sec"]'); await p.click('[data-stg="prev"]');
   }
   await p.click('[data-stg="close"]');
   // print
   await p.emulateMedia({media:'print'}); await p.waitForTimeout(100); await p.emulateMedia({media:'screen'});
   await p.click('[data-ly="close"]');
   ok(tag+' no script errors',errs.length===0,errs.join(' | ').slice(0,200));
  }catch(e){ ok(tag+' completed',false,e.message.split('\n')[0]); }
  await c.close();
 }
}
await b.close();
fs.writeFileSync('/home/claude/qa/results.txt',results.join('\n'));
console.log(results.filter(r=>r.startsWith('FAIL')).join('\n')||'ALL PASS'); console.log('fails',fails,'of',results.length);
})();
