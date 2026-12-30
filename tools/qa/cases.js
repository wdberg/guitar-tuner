// Synthetic test sheets: invented placeholder words only.
module.exports = {
ug: `[Intro]
G D Em C
Em

[Verse 1]
G                 D
 Walking on a quiet morning road
Em               C
Counting every step the long way home
G        D         Em  C
 Sun is up and I am on my way

[Chorus]
C        G        D       Em
La la la, sing it out loud
C        G        D
La la la, under the cloud
| Em | C | G | D | x2

[Outro]
G D Em C`,
chordpro: `{title: Test}
{key: A}
{tempo: 96}
[Verse]
[A]Here is a [E]line of words that [F#m]keep on [D]going
[A]Another [E]line [D]here
{c: Chorus}
[D]Sing the [A]chorus [E]now`,
lyricsOnly: `Just some words
With no chords at all
Another line here`,
tabOnly: `[Riff]
e|-----0---0-----|-----3---3-----|
B|---1---1---1---|---0---0---0---|
G|-2-------------|-0-------------|
D|---------------|---------------|
A|-3-------------|---------------|
E|---------------|-3-------------|`,
oddChords: `[Verse]
Am7b5      C(add9)     G/F#      Bbmaj7
Some words over odd chord names here
E7#9   C6/9   Dsus   A7sus4   N.C.
More words after that line
F♯m        B♭          C♯m7
Unicode sharps and flats too`,
crlf: "[Verse]\r\nC       G\r\nLine one here\r\n\tAm      F\r\n\tLine two with a tab\r\n",
empty: ``,
panels: `{tempo: 120 bpm 4/4}
[Verse 1]
{chords: | C | G | Am | F |}
{strum: D-DU-UDU}
{count: 1+2+3+4+}
C           G
Words for bar one and two
Am          F
Words for bar three and four
[Chorus]
{chords: | F G | C | x2}
{strum: DUDU|DUDU (F to G)}
F     G          C
Chorus words over here
F     G          C
Chorus words once more`,
long: Array.from({length:60},(_,i)=>`[Verse ${i+1}]\nC        G        Am       F\nLine number ${i} with some words on it here`).join("\n\n"),
};
