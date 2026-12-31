const {chromium}=require('playwright'); const C=require('./cases.js'); const fs=require('fs');
const EXP={ ug:{has:['[D]morning','[G] [D] [Em] [C]'],chords:['G','D','Em','C']},
 oddChords:{chords:['Am7b5','C(add9)','G/F#','Bbmaj7','E7#9','C6/9','Dsus','A7sus4','F#m','Bb','C#m7']},
 crlf:{chords:['C','G','Am','F']}, chordpro:{chords:['A','E','F#m','D']}, panels:{chords:['C','G','Am','F']}, tabOnly:{stageTab:true} };
let fails=0; const out=[];
const TMP=fs.mkdtempSync(require('path').join(require('os').tmpdir(),'fretwise-qa-'))+'/';
(async()=>{const b=await chromium.launch();
// make plain PDFs from two cases to test import too
for(const k of ['ug','oddChords']){ const p=await b.newPage(); await p.setContent('<pre style="font:10pt monospace">'+C[k].replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</pre>'); await p.pdf({path:TMP+k+'.pdf',format:'A4'}); await p.close(); }
for(const [k,e] of Object.entries(EXP)){ for(const via of ['paste', ...(fs.existsSync(TMP+k+'.pdf')?['pdf']:[])]){
 const c=await b.newContext({viewport:{width:390,height:844}}); await c.addInitScript(()=>localStorage.setItem('fw-guide-seen','1'));
 const p=await c.newPage(); const errs=[]; p.on('pageerror',x=>errs.push(x.message));
 await p.goto('http://localhost:8770/#library'); await p.waitForSelector('[data-id]'); await p.fill('#q','zach bryan'); await p.waitForTimeout(400);
 await p.click('[data-id="533"]'); await p.click('[data-ly="new"]');
 if(via==='pdf'){ await p.setInputFiles('#lyPdfIn',TMP+k+'.pdf'); await p.waitForFunction(()=>/Imported|couldn/.test(document.getElementById('lyImpMsg').textContent),null,{timeout:30000}); }
 else await p.fill('#lyTxt',C[k]);
 await p.click('[data-ly="totap"]'); await p.click('[data-ly="done"]');
 const t=await p.evaluate(()=>JSON.parse(localStorage.getItem('ilgl-state-v1'))['ly_533'].text);
 const got=[...new Set([...t.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]))];
 const miss=(e.chords||[]).filter(x=>!got.includes(x)); const missHas=(e.has||[]).filter(x=>!t.includes(x));
 await p.click('[data-lpa="stage"]'); await p.waitForSelector('#stgBody'); const tab=!!(await p.$('.stg-tab'));
 const bad=miss.length||missHas.length||(e.stageTab&&!tab)||errs.length;
 out.push(`${bad?'FAIL':'PASS'} ${k} via ${via}${miss.length?' missing chords '+miss:''}${missHas.length?' missing '+missHas:''}${e.stageTab&&!tab?' no tab in stage':''}${errs.length?' errors '+errs:''}`); if(bad) fails++;
 await c.close(); } }
await b.close(); console.log(out.join('\n')); console.log('fails',fails);})();
