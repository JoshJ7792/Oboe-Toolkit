// Repair page: an interactive map of the adjustment screws, with playing tests.
// Screw numbers follow Carlos Coelho's guide and the tests follow Anish Pandit's video, both reworded.
// Usage: OboeRepair.render(main)
const OboeRepair = (() => {
const GUIDE='https://carlosoboe.com/resources/oboe-adjustment-guide/', VIDEO='https://www.youtube.com/watch?v=k7OSiHLRedc';
const Y='https://youtu.be/k7OSiHLRedc?t=';
// n: number; st: v tested in the video, x not in video; t: seconds; pn: Pandit's own number; k: linked keys on the drawing
const D={
1:{h:'Both octave keys',st:'x',what:'Links the two octave keys. Clockwise makes both open less.',k:['o1','o2']},
2:{h:'Thumb key opening',st:'x',what:'Sets how far the thumb key opens.',k:[]},
3:{h:'Third octave opening',st:'x',what:'Sets how far the third octave key opens.',k:['o3']},
4:{h:'Half-hole opening',st:'x',what:'Sets the height of the half-hole key, which shifts the pitch of high C-sharp.',k:['half']},
5:{h:'A key and C vent',st:'v',pn:3,t:454,what:'Makes the A key close the C vent.',play:'B-flat',tap:'The small key between A and B (the C vent), with the middle finger',find:'Top of the L formed by three screws',k:['cv','a']},
6:{h:'C vent and B-flat vent',st:'v',pn:2,t:214,what:'Balances the two vents. If they are uneven, A and B suffer.',play:'B natural',tap:'Both small keys between the main keys',find:'Corner of the L',k:['cv','bv']},
7:{h:'Play in the F-sharp key',st:'v',pn:1,t:296,what:'Sets the free play between the F-sharp key and the bridge key. Some play is required. Clockwise adds more.',play:'No playing test given',tap:'Check that the F-sharp key does not feel stiff',find:'Outer screw of the L',k:['fs']},
8:{h:'G key and B-flat vent',st:'v',pn:4,t:589,what:'Makes the G key close the B-flat vent.',play:'Low F-sharp, holding the G key with the little finger',tap:'The small key above G (the B-flat vent), with the ring finger',find:'Close to the G key',k:['bv','g']},
9:{h:'A key height',st:'x',what:'Sets how high the A key sits, usually a little above G. The A key should close when G-sharp is pressed.',k:['a']},
10:{h:'G-sharp and F-sharp',st:'v',pn:5,t:708,what:'Lets the F-sharp key hold G-sharp closed. Coelho warns not to over-adjust it.',play:'Low C',tap:'The A-flat (G-sharp) key',find:'Top of the lower joint',k:['gs','fs']},
11:{h:'E key and forked F vent',st:'v',pn:7,t:1165,what:'Makes the E key close the forked F vent.',play:'Low E, holding the E key with the ring finger',tap:'The small key above E, with the middle finger. Avoid the trill key',find:'Upper of two neighboring screws',k:['fv','e']},
12:{h:'D key and forked F vent',st:'v',pn:8,t:1304,what:'Makes the D key close the forked F vent. Coelho warns not to over-adjust it.',play:'Forked F',tap:'The same small key above E',find:'Lower of the two',k:['fv','d']},
13:{h:'Low D key height',st:'x',what:'Clockwise lowers the D key, which can tame an E that is too bright or slightly sharp.',k:['d']},
14:{h:'E key and F resonance',st:'v',t:921,what:'Links the E key to the F resonance key, which should seal lightly and never tightly. Not every oboe has one.',play:'Low D',tap:'The F resonance key, lightly',find:'Follow the F resonance key upward',k:['e']},
15:{h:'High C-sharp and low C',st:'v',t:1815,what:'Makes the low C key close the E key. Too loose and high C-sharp goes sharp. Too tight and low C resists.',play:'High C-sharp',tap:'The E key, without covering its tiny hole',find:'By the low C key',k:['e','lc']},
16:{h:'Left-hand E-flat and low C',st:'v',t:846,what:'Keeps the E-flat pad closed on low C, even with the left-hand E-flat pressed.',play:'Low C',tap:'The side E-flat key',find:'By the E-flat hole',k:['p1']},
17:{h:'E-flat lever clearance',st:'x',what:'Contact point between the left-hand E-flat and its large spring. It needs some space and is rarely adjusted.',k:[]},
18:{h:'Low B and low B-flat',st:'v',t:1634,what:'Balances the two pads so they land together. Clockwise puts more tension on B-flat.',play:'Low B, then low B-flat',tap:'Nothing. Compare how easily each one speaks',find:'On the low-note linkage',k:[]},
19:{h:'C-sharp and low B',st:'v',t:1504,what:'Keeps the C-sharp pad closed on low B. Coelho warns not to over-adjust it.',play:'Low B',tap:'Slide to the C-sharp key and listen for a change in tone color',find:'Near the bottom of the joint',k:['p2']},
20:{h:'Left-hand E-flat opening',st:'x',what:'Sets how far the E-flat key opens when you use the left-hand lever.',k:[]}};
const order=[7,6,5,8,10,16,14,11,12,19,18,15];
const time=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const defs=p=>`<defs><linearGradient id="${p}w"><stop stop-color="#57343a"/><stop offset=".3" stop-color="#33191e"/><stop offset="1" stop-color="#170b0d"/></linearGradient><linearGradient id="${p}m"><stop stop-color="#fff"/><stop offset=".45" stop-color="#d5d8dc"/><stop offset="1" stop-color="#868b93"/></linearGradient><radialGradient id="${p}c" cx=".35" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".6" stop-color="#cfd3d8"/><stop offset="1" stop-color="#8d929a"/></radialGradient></defs>`;
const rod=(p,x,a,b)=>`<rect x="${x-5}" y="${a}" width="10" height="${b-a}" fill="url(#${p}m)" stroke="#4a4246"/>`+[a,b].map(y=>`<circle cx="${x}" cy="${y}" r="9" fill="url(#${p}c)" stroke="#4a4246"/>`).join('');
const arm=d=>`<path d="${d}" fill="none" stroke="#4a4246" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#dfe2e6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const cup=(p,id,x,y,r,o)=>`<circle class="cup" data-k="${id}" cx="${x}" cy="${y}" r="${r}" fill="url(#${p}c)" stroke="#4a4246" stroke-width="1.5"/>`+(o?`<circle cx="${x}" cy="${y}" r="${o}" fill="#170b0d"/>`:'');
const pad=(p,id,x,y,rx,ry,t)=>`<ellipse class="cup" data-k="${id}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${t} ${x} ${y})" fill="url(#${p}c)" stroke="#4a4246" stroke-width="1.5"/>`;
const nm=(x,y,s,x0)=>`<path d="M${x0} ${y}H${x-5}" stroke="#1f1315" stroke-width="1" stroke-dasharray="2 3"/><text class="name" x="${x}" y="${y+5}">${s}</text>`;
const scr=(n,x,y,bx,by=y)=>`<g class="s ${D[n].st}" data-n="${n}" tabindex="0" role="button" aria-label="Screw ${n}: ${D[n].h}"><path class="lead" d="M${x} ${y}L${bx} ${by}"/><circle class="head" cx="${x}" cy="${y}" r="9" fill="#f6cf4e" stroke="#1f1315" stroke-width="1.5"/><path d="M${x-5} ${y+4}L${x+5} ${y-4}" stroke="#1f1315" stroke-width="2.5"/><circle class="bub" cx="${bx}" cy="${by}" r="17"/><text x="${bx}" y="${by+6}">${n}</text></g>`;
const ring=(p,y,w=92)=>`<rect x="${200-w/2}" y="${y}" width="${w}" height="9" rx="3" fill="url(#${p}m)" stroke="#4a4246"/>`;
const upper=()=>defs('u')+
`<rect x="184" y="2" width="32" height="14" rx="4" fill="#170b0d"/><path d="M172 14H228Q250 30 238 62H162Q150 30 172 14Z" fill="url(#uw)"/><rect x="158" y="60" width="84" height="790" fill="url(#uw)"/><rect x="168" y="850" width="64" height="34" fill="#c08a4e"/>`+ring('u',60)+ring('u',842)+
rod('u',262,120,335)+rod('u',152,235,385)+rod('u',172,415,825)+rod('u',262,385,800)+
arm('M214 125L240 145H262')+cup('u','o1',212,120,14)+arm('M240 165L222 200V285')+cup('u','o2',216,288,14)+arm('M152 243H238')+arm('M152 318H184')+cup('u','o3',190,318,13)+
arm('M172 410H138')+arm('M172 460H205')+cup('u','half',206,460,21,4)+
arm('M172 522H205')+cup('u','cv',206,522,13)+arm('M172 575H205')+cup('u','a',206,575,21,4)+arm('M172 635H205')+cup('u','bv',206,635,13)+arm('M112 695H205')+cup('u','g',206,695,21,4)+
arm('M172 540H132')+arm('M172 582H132')+arm('M172 655H98V622')+
arm('M172 760H205')+cup('u','gs',206,760,14)+arm('M172 790L128 800')+pad('u','x',112,812,13,30,12)+
nm(290,460,'Half-hole','228')+nm(290,522,'C vent','221')+nm(290,575,'A key','228')+nm(290,635,'B-flat vent','221')+nm(290,695,'G key','228')+nm(290,760,'G-sharp','222')+
scr(1,240,165,345)+scr(2,238,243,345)+scr(3,138,318,48)+scr(4,136,410,48)+scr(5,130,540,48,515)+scr(6,130,582,48,563)+scr(7,98,620,48,611)+scr(8,108,695,48)+scr(9,240,607,378,604);
const lower=()=>defs('l')+
`<rect x="158" y="36" width="84" height="826" fill="url(#lw)"/>`+ring('l',36)+ring('l',852)+
rod('l',172,75,385)+rod('l',256,75,560)+rod('l',198,430,815)+rod('l',246,600,825)+
arm('M172 118H188V48L214 26')+arm('M172 118H205')+cup('l','fs',206,118,21,4)+arm('M172 182H205')+cup('l','fv',206,182,13)+arm('M172 245H205')+cup('l','e',206,245,21,3)+
arm('M172 330H205')+cup('l','d',206,330,23,11)+arm('M172 212H132')+arm('M172 250H132')+arm('M172 312H118')+arm('M172 362H112')+
arm('M198 445L160 412')+arm('M198 480L128 452')+arm('M198 460L172 452')+pad('l','lc',154,402,32,17,14)+pad('l','x',118,440,18,30,-24)+pad('l','x',166,452,17,13,0)+
arm('M150 555H246')+cup('l','p1',152,555,23)+arm('M150 795H246')+cup('l','p2',152,795,23)+arm('M198 690H246')+arm('M256 372H262')+
nm(290,118,'F-sharp key','228')+nm(290,182,'Forked F vent','221')+nm(290,245,'E key','228')+nm(290,330,'D key','230')+
`<text class="name" x="136" y="500" text-anchor="end">Low C and other</text><text class="name" x="136" y="519" text-anchor="end">little-finger keys</text>`+
scr(10,216,24,345)+scr(11,130,212,48,196)+scr(12,130,250,48,246)+scr(13,116,312,48)+scr(14,110,362,48)+scr(20,264,376,345)+scr(15,192,408,345,428)+scr(16,248,555,345,535)+scr(17,246,600,345,592)+scr(18,254,690,345)+scr(19,248,795,345);
const row=n=>{const d=D[n];return `<li><button type="button" data-n="${n}"><b>${n}</b><strong>${d.h}</strong><span class="do">${d.play?(n==7?'Check that the F-sharp key does not feel stiff.':'Play '+d.play.replace(/^(Low|High|Forked)/,m=>m.toLowerCase())+'. '+(n==18?'Compare how easily each one speaks.':n==19?d.tap+'.':'Tap '+d.tap[0].toLowerCase()+d.tap.slice(1)+'.')):d.what}</span><span>${d.t?time(d.t):''}</span></button></li>`};
const at=(s,label)=>`<a href="${Y+s}" target="_blank" rel="noopener">${label||'Watch at '+time(s)}</a>`;
const IDEAS=[
['Adjust to the instrument, not to a rule.','Mechanisms differ between oboes, which is why Pandit trusts playing tests over cigarette paper.',32],
['A wobble or a buzz means a leak.','Sometimes you hear nothing and only feel a faint buzz under the tapping finger.',394],
['Go as loose as you can while it still seals.','Loosen until the wobble appears, then tighten just enough to remove it.',494],
['Turn in tiny steps.','One minute on a clock face at a time, often half. Left loosens and right tightens.',373],
['Reset before you trust a result.','Play a few notes between tests, because a sticking key can hide a leak.',753],
['Expect a compromise on the last screw.','A steadier high C-sharp costs some ease on low C.',1936],
['Test everything again at the end.','One adjustment can expose another. Pandit found a loose screw on the final pass.',2293]];
function render(main){
main.innerHTML=`<div class="repair"><section class="head band">
<h1>What each oboe screw does</h1>
<p>Tap a number. The keys it links light up, with the playing test for it and the moment to watch.</p>
<div class="work"><div><div class="joints"><figure><figcaption>Upper joint</figcaption><svg viewBox="0 0 400 900" role="group" aria-label="Upper joint with screws 1 to 9">${upper()}</svg></figure>
<figure><figcaption>Lower joint</figcaption><svg viewBox="0 0 400 900" role="group" aria-label="Lower joint with screws 10 to 20">${lower()}</svg></figure></div>
<div class="key"><span class="k0"><i></i>Has a test in the video</span><span class="k2"><i></i>Not in the video</span></div></div>
<aside class="panel" aria-live="polite"></aside></div></section>
<section class="band"><h2>How to adjust by playing</h2><p class="soft">From Anish Pandit’s video. Play a note, lightly tap a small linked key, and turn its screw until the tap no longer disturbs the sound.</p><ul class="points">${IDEAS.map(([a,b,t])=>`<li><b>${a}</b> ${b} ${at(t)}</li>`).join('')}</ul></section>
<section class="band"><h2>The tests, in the video’s order</h2><p class="soft">Choose one to see it on the drawing.</p><ul class="tests">${order.map(row).join('')}</ul></section>
<section class="band"><h2>Screws the video skips</h2><p class="soft">Mostly key heights and openings, from Coelho’s guide.</p><ul class="tests">${Object.keys(D).filter(n=>D[n].st=='x').map(row).join('')}</ul></section>
<section class="band"><h2>Sources</h2><p>Screw numbers and functions follow Carlos Coelho’s <a href="${GUIDE}" target="_blank" rel="noopener">Oboe Adjustment Guide</a>. The method and playing tests are from Anish Pandit’s video, <a href="${VIDEO}" target="_blank" rel="noopener">Oboe Adjustment Using Only Playing Tests</a>. Both are reworded here.</p><p>The drawing is simplified and not to scale. Some keywork is left out, and layouts differ between oboes. Coelho also describes an unnumbered bell screw, which not every oboe has.</p></section></div>`;
const root=main.querySelector('.repair'),panel=root.querySelector('.panel'),all=q=>root.querySelectorAll(q);
const pick=n=>{n=+n;const d=D[n],i=order.indexOf(n);
all('.s').forEach(e=>{e.classList.toggle('on',e.dataset.n==n);e.setAttribute('aria-pressed',e.dataset.n==n)});
all('.cup').forEach(e=>e.classList.toggle('on',d.k.includes(e.dataset.k)));
panel.innerHTML=`<div class="t"><b>${n}</b><h2>${d.h.replace(/[A-G]-(flat|sharp)/g,'<span class="nb">$&</span>')}</h2></div><dl><div><dt>What it does</dt><dd>${d.what}</dd></div>`+(d.t?`<div><dt>Play</dt><dd>${d.play}</dd></div><div><dt>Tap</dt><dd>${d.tap}</dd></div><div><dt>Where to look</dt><dd>${d.find}</dd></div>`:'')+`</dl>`+
(d.t?`<a class="go" href="${Y+d.t}" target="_blank" rel="noopener">Watch at ${time(d.t)}</a><p class="soft">${d.pn?`Anish Pandit calls it screw ${d.pn}. `:''}</p>`:'<p class="soft" style="margin-top:12px">The video has no test for this screw.</p>')+
`<div class="steps"><button type="button" class="prev">Previous test</button><button type="button" class="next">Next test</button></div>`;
panel.querySelector('.prev').onclick=()=>{pick(order[i<0?0:(i+11)%12]);panel.querySelector('.prev').focus()};panel.querySelector('.next').onclick=()=>{pick(order[(i+1)%12]);panel.querySelector('.next').focus()}};
all('.s').forEach(e=>{e.onclick=()=>pick(e.dataset.n);e.onkeydown=k=>{if(k.key=='Enter'||k.key==' '){k.preventDefault();pick(e.dataset.n)}}});
all('.tests button').forEach(e=>e.onclick=()=>{pick(e.dataset.n);root.querySelector(`.s[data-n="${e.dataset.n}"]`).scrollIntoView({block:'center'})});
pick(5);
}
return {render};
})();
