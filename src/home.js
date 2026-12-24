// 源码。改完要重新打包成 ../home.js，命令见 README
import * as T from 'three';import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';import{RoomEnvironment}from'three/addons/environments/RoomEnvironment.js';import{Reflector}from'three/addons/objects/Reflector.js';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{RenderPass}from'three/addons/postprocessing/RenderPass.js';import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
import{M,LESSONS,follower,score,typing,onLang,applyLang,shot,loadPiano,isZh,calm}from'./common.js';
const paint=score(document.getElementById('score'),'#f3f2ee','#ffd257');
const labels=document.getElementById('labels'),list=document.querySelector('.list');
onLang(()=>{const z=isZh()?1:0;labels.innerHTML=LESSONS.map(l=>`<span>${l[z]}</span>`).join('');list.innerHTML=LESSONS.map(l=>`<li>${l[z]}</li>`).join('')});
applyLang();
const cv=document.getElementById('stage');let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch{}
if(!R){document.body.classList.add('nogl');document.querySelectorAll('.in').forEach(e=>e.classList.add('on'));throw new Error('WebGL is not available, showing the plain page')}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene;S.background=new T.Color('#08090b');S.fog=new T.Fog('#08090b',26,62);
const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment,.04).texture;S.environmentIntensity=.1;
const cam=new T.PerspectiveCamera(36,1,.1,120);
const spot=new T.SpotLight('#ffe9cf',190,60,.62,.9,1.7);spot.position.set(-7,17,9);spot.target.position.set(1,0,0);spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.radius=5;spot.shadow.bias=-.0004;S.add(spot,spot.target);
const rim=new T.SpotLight('#ff6a3d',150,60,.8,1,1.7);rim.position.set(15,7,-12);S.add(rim,rim.target);
// 琴
const LO=48,HI=84,isB=n=>[1,3,6,8,10].includes(n%12),keys={},wh=[];for(let n=LO;n<=HI;n++)if(!isB(n))wh.push(n);const mid=(wh.length-1)/2;
const kx=n=>isB(n)?kx(n-1)+.5+({1:-.08,3:.08,6:-.1,8:0,10:.1})[n%12]:wh.indexOf(n)-mid;
const gw=new RoundedBoxGeometry(.955,.7,6.2,4,.07),gb=new RoundedBoxGeometry(.56,.72,3.9,4,.09);const piano=new T.Group;S.add(piano);
for(let n=LO;n<=HI;n++){const b=isB(n),piv=new T.Group,m=new T.Mesh(b?gb:gw,new T.MeshPhysicalMaterial({color:b?'#0c0c0e':'#d9d7d0',roughness:b?.28:.32,clearcoat:b?.7:.5,clearcoatRoughness:.2,emissive:'#000'}));
 piv.position.set(kx(n),b?.42:0,-3);m.position.z=b?2.05:3.1;m.castShadow=m.receiveShadow=true;m.userData.n=n;piv.add(m);piano.add(piv);keys[n]={piv,m,b,d:0,to:0,glow:0,hot:0}}
const wood=new T.MeshPhysicalMaterial({color:'#0b0b0d',roughness:.2,clearcoat:1,clearcoatRoughness:.08});const box=(w,h,d,x,y,z)=>{const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,4,.12),wood);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;piano.add(m)};
const wd=wh.length;box(wd+3,1.5,1.2,0,.45,-3.7);box(1.4,1.35,7.4,-wd/2-.78,.15,-.1);box(1.4,1.35,7.4,wd/2+.78,.15,-.1);box(wd+3,.6,1,0,-.42,3.75);
const felt=new T.Mesh(new T.BoxGeometry(wd,.14,.16),new T.MeshStandardMaterial({color:'#8d1624',roughness:1}));felt.position.set(0,.42,-3.02);piano.add(felt);
const floor=new Reflector(new T.PlaneGeometry(140,90),{textureWidth:1024,textureHeight:640,color:'#4a4a4f',clipBias:.002});floor.rotation.x=-Math.PI/2;floor.position.y=-.86;S.add(floor);
const veil=new T.Mesh(new T.PlaneGeometry(140,90),new T.MeshBasicMaterial({color:'#08090b',transparent:true,opacity:.62}));veil.rotation.x=-Math.PI/2;veil.position.y=-.85;veil.renderOrder=-1;S.add(veil);
// 光柱
const beamG=new T.PlaneGeometry(1,1);beamG.translate(0,.5,0);const beams=[];
const beamM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{c:{value:new T.Color},a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 c;uniform float a;void main(){float e=smoothstep(0.,.18,u.x)*smoothstep(1.,.82,u.x);float core=smoothstep(.25,.5,u.x)*smoothstep(.75,.5,u.x);float v=pow(1.-u.y,1.7)*smoothstep(0.,.05,u.y);gl_FragColor=vec4(c*(1.+core*1.5),a*e*v);}'});
for(let i=0;i<26;i++){const m=new T.Mesh(beamG,beamM());m.visible=false;S.add(m);beams.push({m,t:9})}let bi=0;
const beam=(n,c)=>{const b=beams[bi++%beams.length];b.t=0;b.m.visible=true;b.m.position.set(kx(n),.4,isB(n)?-2.2:-2.6);b.m.material.uniforms.c.value.set(c)};
// 编曲墙：横轴是琴键，纵轴是时间，数据来自《晨光动机》
const roll=[];M.forEach((c,i)=>{(i<8?[c[0]+12]:c.map(n=>n)).forEach(n=>roll.push([Math.min(n,83),i,1,i<8?'#f3f2ee':'#ff6a3d']));if(i%2==0){const r=[48,53,55,48,53,55][i/2|0];roll.push([r,i,1.9,'#ffd257'])}if(i<8&&i%2==0)[64,67].forEach(n=>roll.push([n,i,1.6,'#ff6a3d']))});
const rg=new RoundedBoxGeometry(.84,1,.34,3,.1),bars=roll.map(([n,t,l,c])=>{const m=new T.Mesh(rg,new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.4,roughness:.5,transparent:true}));m.position.set(kx(n),0,-3.4);m.scale.y=l*1.02-.14;m.userData={y:1.9+t*1.05+l*.5,t};m.visible=false;S.add(m);return m});
// 火花：弹下去从键上溅起来
const SN=260,sp=new Float32Array(SN*3).fill(-99),sv=new Float32Array(SN*3),sl=new Float32Array(SN),sg=new T.BufferGeometry;sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('life',new T.BufferAttribute(sl,1));let si=0;
const sparks=new T.Points(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{s:{value:1}},vertexShader:'attribute float life;varying float l;uniform float s;void main(){l=life;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=s*(1.+l*2.6)*18./-p.z;}',fragmentShader:'varying float l;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.25,.05),vec3(1.,.85,.6),l)*2.,smoothstep(.5,.1,d)*l);}'}));sparks.frustumCulled=false;S.add(sparks);
const burst=(x,y,z,k=16)=>{if(calm)return;for(let j=0;j<k;j++){const i=si++%SN;sp.set([x+(Math.random()-.5)*.7,y,z+(Math.random()-.5)*1.6],i*3);sv.set([(Math.random()-.5)*2.6,3+Math.random()*6,(Math.random()-.5)*2.4],i*3);sl[i]=.7+Math.random()*.3}};
// 设备：合成器和 4×4 打击垫，从地面升起，用光缆接到琴上
const gear=new T.Group;S.add(gear);const pads={},syn={},gm=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.38,clearcoat:.4,clearcoatRoughness:.3,emissive:'#000',...o});
const put=(g,w,h,d,rad,mat,x,y,z)=>{const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,4,rad),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const synth=new T.Group;synth.position.set(-1.6,0,10.6);synth.rotation.y=.1;gear.add(synth);put(synth,12.6,.9,6,.2,gm('#e9e6de'),0,-.35,0);put(synth,12,.12,1.9,.05,gm('#17181b'),0,.12,-1.8);
const oled=put(synth,2.5,.06,1.1,.03,gm('#120804',{emissive:'#ff6a3d',emissiveIntensity:1.6}),-4.5,.2,-1.8);const knobs=[];for(let i=0;i<7;i++){const k=new T.Mesh(new T.CylinderGeometry(.3,.34,.42,28),gm(i%3==1?'#ff6a3d':'#2a2b2f'));k.position.set(-2.1+i*1.18,.38,-1.8);k.castShadow=true;const l=new T.Mesh(new T.BoxGeometry(.06,.03,.26),gm('#fff',{emissive:'#fff',emissiveIntensity:.8}));l.position.set(0,.22,-.14);k.add(l);synth.add(k);knobs.push(k)}
const swh=[];for(let n=60;n<84;n++)if(!isB(n))swh.push(n);const sx=n=>isB(n)?sx(n-1)+.42:(swh.indexOf(n)-6.5)*.85;
for(let n=60;n<84;n++){const b=isB(n),m=put(synth,b?.46:.8,b?.44:.34,b?2:3.3,.06,gm(b?'#101012':'#f4f2ec'),sx(n),b?.36:.14,b?.42:1.08);m.userData={n,y:m.position.y,g:0,c:b?'#101012':'#f4f2ec'};syn[n]=m}
const box4=new T.Group;box4.position.set(10.6,0,9.7);box4.rotation.y=-.24;gear.add(box4);put(box4,7.2,1,7.2,.25,gm('#1b1c20'),0,-.3,0);
for(let i=0;i<16;i++){const n=60+i,m=put(box4,1.44,.4,1.44,.12,gm('#4b4d55',{roughness:.6}),(i%4-1.5)*1.66,.3,(1.5-(i/4|0))*1.66);m.userData={n,y:.3,g:0,c:'#4b4d55',i};pads[n]=m}
const cm=()=>new T.ShaderMaterial({uniforms:{t:{value:0},k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,k;void main(){float p=fract(u.x*1.5-t*.55);float w=smoothstep(.72,.98,p)*smoothstep(1.,.98,p);gl_FragColor=vec4(vec3(.05,.05,.055)+vec3(1.,.36,.12)*(w*2.6+k*1.4+.12),1.);}'});
const cable=pts=>{const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),90,.085,8),cm());gear.add(m);return m};
const cables=[cable([[-3.6,-.2,7.8],[-4,-.65,6.6],[-7,-.74,6.4],[-8,-.6,5.2],[-7.6,-.3,4.1]]),cable([[10,-.2,6.3],[9.6,-.7,5.7],[7.6,-.74,6],[6.6,-.6,5.2],[6.8,-.3,4.1]])];
const gearLight=new T.SpotLight('#ffe9cf',0,40,.7,.9,1.7);gearLight.position.set(3,14,19);gearLight.target.position.set(4,0,9);S.add(gearLight,gearLight.target);
const flash=(n,k)=>{const p=pads[60+((n-60)%16+16)%16],s=syn[n];if(p)p.userData.g=k;if(s)s.userData.g=k};
// 巨屏：四块弧形 LED 围成一圈，滚动时整圈转
const RR=34,SW=31,SH=SW/1.6,STEP=.96,TOUR=['practice','learn','studio','theory'],ring=new T.Group;ring.position.z=20;S.add(ring);
const sgeo=new T.PlaneGeometry(SW,SH,64,1);{const p=sgeo.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/RR;p.setX(i,Math.sin(a)*RR);p.setZ(i,-Math.cos(a)*RR)}sgeo.computeBoundingSphere()}
const LED=`varying vec2 u;uniform sampler2D map;uniform float on,foc,dim,t,has;uniform vec2 hit;
vec3 dec(vec3 c){return pow(c,vec3(2.2));}float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 g=vec2(176.,110.),c=floor(u*g),f=fract(u*g)-.5;float r=hs(c),dt=smoothstep(.48,.2,length(f));
float sw=smoothstep(0.,.3,on*1.75-(abs(u.x-.5)*1.5+r*.5+.05))*has;
vec3 led=dec(texture2D(map,(c+.5)/g).rgb)*dt*1.7,cr=min(dec(texture2D(map,u).rgb)*1.3,vec3(.8))+vec3(.012,.012,.014);
vec3 col=mix(led,cr,foc)*sw*dim;vec3 hot=vec3(1.,.32,.12);
col+=hot*sw*(1.-sw)*4.*dt*1.6;
col+=hot*dt*step(.985,hs(c+floor(t*7.)))*(1.-sw)*step(.02,on)*1.2;
float d=length((u-vec2(hit.x,-.05))*vec2(1.6,1.)),w=exp(-pow((d-hit.y*1.1)*8.,2.))*exp(-hit.y*2.);col+=hot*w*dt*mix(.6,.16,foc)*sw;
gl_FragColor=vec4(col,1.);}`;
const blank=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);blank.needsUpdate=true;
const walls=TOUR.map((n,i)=>{const m=new T.Mesh(sgeo,new T.ShaderMaterial({uniforms:{map:{value:blank},on:{value:0},foc:{value:0},dim:{value:0},t:{value:0},has:{value:0},hit:{value:new T.Vector2(.5,9)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:LED}));m.rotation.y=-i*STEP;m.position.y=SH/2;ring.add(m);return m});
const glow=new T.PointLight('#ffb79a',0,60,1.5);glow.position.set(0,8,-9);S.add(glow);
let wanted=false,vid;const TL=new T.TextureLoader;
function fillWalls(){wanted=true;walls.forEach((m,i)=>{const U=m.material.uniforms;const set=x=>{x.minFilter=T.LinearMipmapLinearFilter;x.anisotropy=8;U.map.value.dispose?.();U.map.value=x;U.has.value=1};
 TL.load(shot(TOUR[i]),x=>{if(i||!vid?.ok)set(x)});
 if(!i&&!calm){vid?.pause();const e=vid=document.createElement('video');Object.assign(e,{muted:true,loop:true,playsInline:true,preload:'auto',src:shot('practice','mp4')});e.addEventListener('playing',()=>{if(vid!==e||e.ok)return;e.ok=1;const x=new T.VideoTexture(e);x.minFilter=x.magFilter=T.LinearFilter;U.map.value=x;U.has.value=1});if(inTour)e.play().catch(()=>{})}})}
let inTour=false;onLang(()=>{if(wanted)fillWalls()});
const c=new T.Color,C2=new T.Color;
const F=follower({press(n,u,ok){const k=keys[n];if(!k)return;flash(n,ok||!u?1:.4);burst(kx(n),.7,isB(n)?-.5:1.4,u?18:7);walls.forEach(w=>w.material.uniforms.hit.value.set(.5+kx(n)/SW,0));k.to=1;k.hot=ok?1:.35;beam(n,u?(ok?'#ff6a3d':'#6b7280'):'#ff9b55')},release(n){if(keys[n])keys[n].to=0},change:s=>{paint(s.i);document.getElementById('score').style.setProperty('--i',s.i)}});paint(0);
typing(n=>F.play(n));
const ray=new T.Raycaster,mouse=new T.Vector2,hits=[...piano.children.flatMap(p=>p.children?.filter(c=>c.userData.n)??[]),...Object.values(syn),...Object.values(pads)];let px=0,py=0;
const pick=e=>{mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mouse,cam);return ray.intersectObjects(hits)[0]?.object.userData.n};
let dn;cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];if(e.pointerType==='mouse'){const n=pick(e);if(n)F.play(n)}});cv.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'&&dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<9){const n=pick(e);if(n)F.play(n)}});
addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;if(e.pointerType==='mouse')cv.classList.toggle('can',e.target===cv&&!!pick(e))});
['pointerdown','scroll','keydown'].forEach(k=>addEventListener(k,loadPiano,{once:true,passive:true}));
// 机位：每一幕一个
const wide=[[-6,6.2,18, .4,3.3,0,38],[-2.2,12.8,12,-2.2,1.5,-3.1,38],[-1.9,4.4,9.6,-1.9,3.05,-2,38],[5,8,24,-4.6,6.6,-3,40],[.6,18.5,27.5,.6,5,4.2,46],[0,7.8,20,0,7.5,-14,49],[-9,2.4,12.5,2,2.7,-1,40]];
const tall=[[-2.5,10,19,.5,3.4,0,46],[-1.6,16,14,-1.6,4.4,-1.5,43],[.5,9,17,.5,5,-1,40],[3,9,36,-.5,11.5,-3,46],[0,22,34,0,6.6,3,46],[0,9,19,0,8.6,-14,50],[-5,5,17,.5,4,-1,48]];
let dpr=1.75,comp,bloom,shots=wide;function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,dpr));R.setSize(w,h,false);cam.aspect=w/h;shots=w/h<.9?tall:wide;comp?.setPixelRatio(R.getPixelRatio());comp?.setSize(w,h)}
comp=new EffectComposer(R,new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));bloom=new UnrealBloomPass(new T.Vector2(1,1),.42,.6,1);comp.addPass(bloom);comp.addPass(new OutputPass);size();addEventListener('resize',size);
const secs=[...document.querySelectorAll('section')],TI=secs.findIndex(x=>x.classList.contains('tour')),tour=secs[TI],th2=tour.querySelector('h2'),caps=tour.querySelector('.caps'),capEls=[...caps.children];
// 每幕停住时机位不动，这一幕滑走时才换下一个机位
const at=()=>{const y=scrollY,i=Math.max(0,secs.findLastIndex(s=>s.offsetTop<=y+1)),s=secs[i],e=y-s.offsetTop,H=s.offsetHeight;return Math.min(secs.length-1,i+T.MathUtils.smoothstep(e,H-innerHeight*1.12,H))};
const tourP=()=>T.MathUtils.clamp((scrollY-tour.offsetTop)/(tour.offsetHeight-innerHeight),0,1);let ringAt=0,power=0,slow=0,fc=0;
let cur=at(),v=new T.Vector3;const near=(s,k)=>Math.max(0,1-Math.abs(s-k)*2.2);const clock=new T.Clock;const span=()=>labels.children;let intro=calm?1:0;
function frame(){const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;intro=Math.min(1,intro+dt/2.4);const io=1-(1-intro)**4;cur+=(at()-cur)*(calm?1:1-Math.exp(-dt*6));const i=Math.floor(cur),f=cur-i,a=shots[i],b=shots[Math.min(i+1,shots.length-1)],L=k=>a[k]+(b[k]-a[k])*f;
 cam.position.set(L(0)+px*1.6-(1-io)*9,L(1)-py*.9+(1-io)*5,L(2)+(1-io)*7);cam.fov=L(6);cam.updateProjectionMatrix();cam.lookAt(L(3),L(4),L(5));
 F.idle(performance.now());const w2=near(cur,2),w3=near(cur,3),left=F.left();spot.intensity=(250-w3*70-near(cur,1)*60)*io;rim.intensity=(62+w3*50)*io;
 secs.forEach((x,j)=>x.firstElementChild.classList.toggle('on',Math.abs(cur-j)<.5));
 // 巨屏
 const w5=T.MathUtils.smoothstep(1-Math.abs(cur-TI),.25,1),u=tourP(),q=T.MathUtils.clamp((u-.13)/.87*4,0,3.999),k0=Math.floor(q),fr=q-k0,tgt=Math.min(3,k0+T.MathUtils.smoothstep(fr,.7,1)),lit=u>.1;
 if(cur>2.6&&!wanted)fillWalls();const nowIn=w5>.02;if(nowIn!==inTour){inTour=nowIn;vid&&(nowIn?vid.play().catch(()=>{}):vid.pause())}
 ringAt+=(tgt-ringAt)*(calm?1:1-Math.exp(-dt*7));power+=((lit?1:.16)*(w5>.5?1:0)-power)*(calm?1:1-Math.exp(-dt*(lit?1.9:4)));
 ring.visible=w5>.01;const small=innerWidth/innerHeight<.9;ring.position.y=.7-(1-w5)*26;ring.rotation.y=(ringAt+(small?(Math.min(1,fr/.7)-.5)*.42*(ringAt>2.99||fr<.7?1:0):(fr-.5)*.03))*STEP;
 walls.forEach((m,j)=>{const a=Math.max(0,1-Math.abs(j-ringAt)),U=m.material.uniforms;U.on.value=power;U.foc.value=T.MathUtils.smoothstep(a,.5,.95)*T.MathUtils.smoothstep(power,.75,.97);U.dim.value=.34+.72*a;U.t.value=t;U.hit.value.y+=dt});
 glow.intensity=power*w5*200;rim.intensity*=1-w5*.85;bloom.strength=.42-.26*w5*power;th2.classList.toggle('gone',lit);caps.classList.toggle('show',lit&&w5>.6);const act=Math.round(ringAt);capEls.forEach((e,j)=>e.classList.toggle('now',j===act));
 // 设备
 const w4=T.MathUtils.smoothstep(1-Math.abs(cur-4),.15,.95);gear.visible=w4>.01;if(gear.visible){gear.position.set(small?-2.6:0,-(1-w4)*5,small?1.8:0);gear.scale.setScalar(small?.62:1);synth.rotation.z=(1-w4)*.12;box4.rotation.z=-(1-w4)*.16;gearLight.intensity=w4*240;knobs.forEach((k,j)=>k.rotation.y=Math.sin(t*.6+j)*.9);oled.material.emissiveIntensity=1.1+.5*Math.sin(t*3);
  const st=Math.floor(t*4)%16;[...Object.values(pads),...Object.values(syn)].forEach(m=>{const d=m.userData;d.g*=Math.exp(-dt*3.4);const wave=d.i===undefined||calm?0:Math.max(0,Math.sin(t*2.2-(d.i%4)*.7-(d.i>>2)*.9))**4*.5+((d.i*5+st)%16===0?.35:0);const g=Math.max(d.g,wave);m.position.y=d.y-d.g*.12;c.set('#ff5a26').lerp(C2.set('#ffc02e'),d.i===undefined?.2:(d.i%4)/4);m.material.emissive.copy(c).multiplyScalar(g*1.5);m.material.color.set(d.c).lerp(c,g*.8)});
  cables.forEach(m=>{const U=m.material.uniforms;U.t.value=t;U.k.value*=Math.exp(-dt*3);if(Object.values(pads).some(p=>p.userData.g>.95))U.k.value=1})}
 // 火花
 for(let j=0;j<SN;j++)if(sl[j]>0){sl[j]=Math.max(0,sl[j]-dt*.9);sv[j*3+1]-=dt*7;for(let z=0;z<3;z++)sp[j*3+z]+=sv[j*3+z]*dt}sg.attributes.position.needsUpdate=sg.attributes.life.needsUpdate=true;sparks.material.uniforms.s.value=R.getPixelRatio()*innerHeight/900*2;
 // 卡就降分辨率
 if(t>4&&!document.hidden){slow+=dt;if(++fc===50){if(slow/fc>.027&&dpr>1){dpr=dpr>1.3?1.25:1;size()}slow=fc=0}}
 
 for(let n=LO;n<=HI;n++){const k=keys[n];k.d+=(k.to-k.d)*(1-Math.exp(-dt*(k.to?38:14)));k.piv.rotation.x=k.d*.062;k.hot*=k.to?1:Math.exp(-dt*4);const tg=left.includes(n)&&cur<1.6?1:0;k.glow+=(tg-k.glow)*(1-Math.exp(-dt*9));
  const les=n>=60&&n<72?w2*(.4+.6*Math.max(0,Math.sin(t*1.7-(n-60)*.52))):0;c.set('#000').lerp(new T.Color('#ffc02e'),k.glow*(.62+.2*Math.sin(t*4))).lerp(new T.Color('#ff5a26'),Math.min(1,k.hot));if(les)c.lerp(new T.Color('#ffb52e'),les*.8);k.m.material.emissive.copy(c);const mx=Math.max(c.r,c.g,c.b);k.m.material.color.set(k.b?'#0c0c0e':'#d9d7d0').lerp(C2.copy(c),Math.min(.92,mx*1.1));k.m.material.emissiveIntensity=k.b?1.3:.8}
 beams.forEach(b=>{if(b.t>3)return b.m.visible=false;b.t+=dt;const p=b.t;b.m.scale.set(.92,Math.min(1,p*3.2)*11+p*2,1);b.m.position.y=.4+Math.max(0,p-.5)*1.6;b.m.material.uniforms.a.value=Math.min(1,p*14)*Math.max(0,1-p/2.8)*.85*(cur>5.6?.3:1-w5*.75)});
 bars.forEach(m=>{const q=T.MathUtils.clamp(w3*2.1-m.userData.t*.085,0,1),e=1-(1-q)**3;m.visible=q>.01;m.position.y=m.userData.y-(1-e)*3;m.material.opacity=e;m.material.emissiveIntensity=.22+.75*Math.max(0,Math.sin(t*2.2-m.userData.t*.6))**6});
 labels.style.opacity=w2>.25?(w2-.25)/.75:0;if(w2>.2)[...span()].forEach((s,j)=>{const n=60+j;v.set(kx(60)-.1+j*.59,1.15,-3).project(cam);s.style.transform=`translate(${(v.x*.5+.5)*innerWidth}px,${(.5-v.y*.5)*innerHeight-14}px) translateY(-50%) rotate(-58deg)`});
 comp.render()}
R.setAnimationLoop(frame);
