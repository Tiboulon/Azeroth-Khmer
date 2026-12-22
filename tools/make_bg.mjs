// Dessine les trois fonds de l'app (Alliance, Horde, neutre) : écrit /tmp/bg-{a,h,n}.html, à photographier en 1080 × 1920 puis à convertir en img/bg-*.webp (900 × 1600).
import fs from 'fs';
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const ridge=(r,y,amp,step,j)=>{let d=`M-40 ${y}`,x=-40,up=1;while(x<1120){x+=step*(.6+r()*.8);d+=`L${x|0} ${(y-(up?amp*(1-j*r()):amp*.15*r()))|0}`;up=!up}return d+`L1120 ${y}V1920H-40Z`};
const spire=(x,y,w,h)=>`M${x} ${y}v${-h}l${w/2} ${-h*.42}l${w/2} ${h*.42}v${h}Z`;
const horn=(x,y,w,h,k)=>`M${x} ${y}Q${x+w*.1} ${y-h*.7} ${x+w*(.5+.5*k)} ${y-h}Q${x+w*.9} ${y-h*.5} ${x+w} ${y}Z`;
const mesa=(x,y,w,h)=>`M${x} ${y}l${w*.1} ${-h*.8}l${w*.06} ${-h*.2}h${w*.66}l${w*.08} ${h*.2}l${w*.1} ${h*.8}Z`;
const pine=(x,y,s)=>`M${x} ${y-s}l${s*.3} ${s*.42}h${-s*.12}l${s*.24} ${s*.34}h${-s*.14}l${s*.2} ${s*.24}h${-s*.96}l${s*.2} ${-s*.24}h${-s*.14}l${s*.24} ${-s*.34}h${-s*.12}Z`;
const T={a:{sky:['#0b1424','#13233f','#1d3355','#0f1a2c'],glow:'#5f8fd8',l:['#16294a','#101f39','#0b1628','#070e1a'],
 mid:y=>[[300,60,240],[400,90,330],[560,110,400],[720,90,320],[830,60,230]].map(([x,w,h])=>spire(x,y+60,w,h)).join('')+`M260 ${y+80}v-170h660v170Z`},
 h:{sky:['#1a0c0a','#3a1610','#57241a','#23100b'],glow:'#e07a45',l:['#45201a','#311510','#1f0d09','#120705'],
 mid:y=>mesa(-60,y+90,360,430)+mesa(800,y+90,360,360)+`M390 ${y+80}v-190h310v190Z`+[[380,1],[470,1],[560,-1],[650,-1]].map(([x,k])=>horn(x,y-90,60,190,k)).join('')},
 n:{sky:['#120e0a','#231a10','#35281a','#17110b'],glow:'#e0b34a',l:['#2c2116','#211810','#17110b','#0d0a07'],mid:y=>''}};
for(const [id,t] of Object.entries(T)){const r=rng(id==='a'?41:id==='h'?77:19);
 const st=Array.from({length:70},()=>`<circle cx="${r()*1080|0}" cy="${r()*900|0}" r="${(1+r()*1.8).toFixed(1)}" opacity="${(.12+r()*.4).toFixed(2)}"/>`).join('');
 fs.writeFileSync(`/tmp/bg-${id}.html`,`<body style="margin:0"><svg width="1080" height="1920" viewBox="0 0 1080 1920" style="display:block"><defs><linearGradient id="s" x2="0" y2="1">${t.sky.map((c,i)=>`<stop offset="${[0,.38,.66,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient><radialGradient id="g"><stop offset="0" stop-color="${t.glow}" stop-opacity=".42"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#s)"/><g fill="#fff">${st}</g><circle cx="590" cy="1180" r="620" fill="url(#g)"/>
 <path d="${ridge(r,1330,250,210,.6)}" fill="${t.l[0]}"/><path d="${t.mid(1480)}" fill="${t.l[1]}"/><path d="${ridge(r,1540,130,170,.7)}" fill="${t.l[1]}"/><path d="${ridge(r,1690,80,190,.7)}" fill="${t.l[2]}"/>${id==='h'?'':`<path d="${[[60,300],[190,220],[300,170],[1010,310],[890,230],[780,180]].map(([x,s])=>pine(x,1900,s)).join('')}" fill="${t.l[3]}"/>`}<path d="M0 1830q270 -50 540 0t540 0v90H0Z" fill="${t.l[3]}"/></svg>`)}
