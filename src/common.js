// 三个方向共用：语言、声音、曲子、五线谱
export const M=[[60],[62],[64],[65],[67],[65],[64],[62],[60,64,67],[65,69,72],[67,71,74],[60,64,67]];
export const JP=['1','2','3','4','5','4','3','2','C','F','G','C'];
export const LESSONS=[
['Your first C major scale','第一条 C 大调'],['Find notes by ear','听音找位置'],['A two-bar melody','两小节旋律'],
['Triad colors','三和弦的色彩'],['C–G–Am–F','C–G–Am–F'],['Harmonize a melody','为旋律配和弦'],
['Meet the 16 steps','认识十六步'],['Kick and snare','底鼓与军鼓'],['A four-bar fill','四小节加花'],
['Texture and layers','织体与层次'],['Sections and dynamics','段落与动态'],['Export your first piece','导出第一首作品']];
const root=document.documentElement;
export const isZh=()=>root.lang==='zh-CN';
const subs=[];export const onLang=f=>subs.push(f);
// 标题按 <br> 拆行，好一行一行升起
const lines=e=>{e.innerHTML=e.innerHTML.split(/<br\s*\/?>/).map((l,n)=>`<span class="ln" style="--n:${n}"><span>${l}</span></span>`).join('')};
export function applyLang(){
 document.querySelectorAll('[data-zh]').forEach(e=>{e.dataset.en??=e.innerHTML;e.innerHTML=isZh()?e.dataset.zh:e.dataset.en;if(/^H[12]$/.test(e.tagName))lines(e)});
 document.querySelectorAll('[data-app]').forEach(e=>e.href='https://juanbufu.github.io/motiflab/?lang='+(isZh()?'zh':'en'));
 document.querySelectorAll('img[data-shot]').forEach(e=>e.src=shot(e.dataset.shot));
 document.getElementById('stage').setAttribute('aria-label',isZh()?'能弹的钢琴':'A piano you can play');
 document.getElementById('lang').lang=isZh()?'en':'zh-CN';
 subs.forEach(f=>f())}
export const shot=(n,ext='jpg')=>`assets/app/${n}-${isZh()?'zh':'en'}.${ext}`;
try{const q=new URLSearchParams(location.search).get('lang');if(q==='zh'||(!q&&localStorage.lang==='zh-CN'))root.lang='zh-CN'}catch{}
document.getElementById('lang').addEventListener('click',()=>{root.lang=isZh()?'en':'zh-CN';try{localStorage.lang=root.lang}catch{}applyLang()});
export const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 声音：真钢琴采样（MuseScore 音源，MIT，见 assets/piano/LICENSE.md）；没下载完先用合成音顶上
let ctx,out;const raw={},buf={},NOTES=[48,54,60,66,72,78,84];
let asked;export const loadPiano=()=>{if(asked)return;asked=1;NOTES.forEach(n=>fetch(`assets/piano/${n}.mp3`).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b){raw[n]=b;decode()}}).catch(()=>{}))};
const decode=()=>{if(!ctx)return;for(const n in raw){const b=raw[n];delete raw[n];ctx.decodeAudioData(b).then(d=>buf[n]=d).catch(()=>{})}};
export function tone(n,v=.55){ctx??=new(window.AudioContext||window.webkitAudioContext)();ctx.resume();loadPiano();decode();
 if(!out){out=ctx.createDynamicsCompressor();out.connect(ctx.destination)}
 const t=ctx.currentTime,g=ctx.createGain();g.connect(out);const near=Object.keys(buf).map(Number).sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))[0];
 if(near&&Math.abs(near-n)<=6){const s=ctx.createBufferSource();s.buffer=buf[near];s.playbackRate.value=2**((n-near)/12);g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+1.5,.35);s.connect(g);s.start(t);s.stop(t+3.6);return}
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.36,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+1.9);
 [[1,1],[2.001,.42],[3.003,.18],[4.01,.08]].forEach(([h,a])=>{const o=ctx.createOscillator(),q=ctx.createGain();o.frequency.value=440*2**((n-69)/12)*h;q.gain.value=a;o.connect(q).connect(g);o.start(t);o.stop(t+2)})}
// 等你弹：弹对了才往前走。没人碰时自己演示（无声）
export function follower({press,release,change}){let i=0,held=new Set,last=-1e9,demo=0;
 const s={get i(){return i},get target(){return M[i]},left(){return M[i].filter(n=>!held.has(n))},
 play(n,user=true){if(user){last=performance.now();tone(n)}press(n,user,M[i].includes(n));
  if(M[i].includes(n)){held.add(n);if(!s.left().length){held=new Set;i=(i+1)%M.length}}change?.(s);setTimeout(()=>release(n),user?260:380)},
 idle(now){if(calm||document.hidden)return;if(now-last>9000&&now-demo>780){demo=now;s.left().slice().forEach(n=>s.play(n,false))}}};return s}
// 五线谱（真实音高）
export function score(el,ink,hot){const W=1040,sx=70,dx=78,ln=y=>`<path d="M0 ${y}H${W}" stroke="${ink}" stroke-opacity=".42"/>`;const deg=n=>{const o=Math.floor(n/12),p=[0,0,1,1,2,3,3,4,4,5,5,6][n%12];return o*7+p};
 const y=n=>96-(deg(n)-deg(64))*7;let h=[40,54,68,82,96].map(ln).join('');
 M.forEach((c,i)=>{const x=sx+i*dx;h+=`<g data-i="${i}" fill="${ink}" stroke="${ink}">`+(c.includes(60)?`<path d="M${x-15} 110h30" stroke-width="1.5"/>`:'')+c.map(n=>`<ellipse cx="${x}" cy="${y(n)}" rx="8.4" ry="6" transform="rotate(-18 ${x} ${y(n)})" stroke="none"/>`).join('')+`<path d="M${x+7.6} ${y(c[0])-2}V${y(c.at(-1))-42}" stroke-width="1.8"/><text x="${x}" y="146" text-anchor="middle" stroke="none" font-size="17" font-weight="600">${JP[i]}</text></g>`});
 el.innerHTML=`<svg viewBox="0 0 ${W-30} 156" role="img" aria-label="Morning Motif score">${h}</svg>`;
 return i=>el.querySelectorAll('g').forEach(g=>{const on=+g.dataset.i===i,done=+g.dataset.i<i;g.setAttribute('fill',on?hot:ink);g.setAttribute('stroke',on?hot:ink);g.style.opacity=done?.35:1})}
// 电脑键盘
const K={a:60,w:61,s:62,e:63,d:64,f:65,t:66,g:67,y:68,h:69,u:70,j:71,k:72,o:73,l:74};
export const typing=f=>addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;const n=K[e.key.toLowerCase()];if(n)f(n)});
