/* Studio: customization controls and the 3D plushie (from the studio design file) */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const DEF={body:'round',ears:'pointy',eye:'#5a3a1e',eyeSize:1,mouth:'smile',glasses:'none',cloth:'none',hat:'none',acc:[],fabric:'#7db4f0',fab:'minky',size:25};
let S={...DEF},M={name:'',pers:'Cuddly',msg:''},hist=[],fut=[],cat='body',ready=false;
const OPT={
body:[['Round','body','round'],['Tall','body','tall'],['Chubby','body','chubby'],['Pointy ears','ears','pointy'],['Round ears','ears','round'],['Floppy ears','ears','floppy']],
cloth:[['None','cloth','none'],['T-shirt','cloth','tee','#ff8a7a'],['Hoodie','cloth','hoodie','#b9a8f0'],['Sweater','cloth','sweater','#ffcfb0'],['Dress','cloth','dress','#ffb4c4'],['Shorts','cloth','shorts','#6c8ad6'],['Trousers','cloth','pants','#5b6fb0'],['Jacket','cloth','jacket','#c9774a']],
glasses:[['None','glasses','none'],['Round','glasses','round'],['Square','glasses','square'],['Sunglasses','glasses','sun']],
eyes:[['Brown','eye','#5a3a1e','#5a3a1e'],['Black','eye','#111','#111'],['Blue','eye','#3a7bd5','#3a7bd5'],['Green','eye','#3f9a5a','#3f9a5a'],['Hazel','eye','#9a7a2e','#9a7a2e'],['Grey','eye','#8a8f99','#8a8f99'],['Amber','eye','#d98a1f','#d98a1f'],['Violet','eye','#7a56c9','#7a56c9'],['Teal','eye','#2a9d9d','#2a9d9d'],['Pink','eye','#e0667f','#e0667f'],['Small','eyeSize',.8],['Big','eyeSize',1.25]],
mouth:[['Smile','mouth','smile'],['Happy','mouth','happy'],['Surprised','mouth','wow'],['Playful','mouth','smirk']],
size:[['Mini 15cm','size',15],['Small 20cm','size',20],['Medium 25cm','size',25],['Large 35cm','size',35],['XL 45cm','size',45]],
orn:[['Bow','acc','bow'],['Hat','acc','hat'],['Scarf','acc','scarf'],['Badge','acc','badge'],['Shoes','acc','shoes'],['Bag','acc','bag']],
fabric:[['Pink','fabric','#ffb4c4','#ffb4c4'],['Blue','fabric','#7db4f0','#7db4f0'],['Cream','fabric','#fff0d6','#fff0d6'],['Lavender','fabric','#c9b8ff','#c9b8ff'],['Peach','fabric','#ffcfb0','#ffcfb0'],['Minky','fab','minky'],['Velvet','fab','velvet'],['Fur','fab','fur']]};
Object.assign(OPT,CAT.opts());
const SUB={};
const TREE=[['Plushie','body'],['Head','body',1],['Body','body',1],['Left Arm','body',1],['Right Arm','body',1],['Left Leg','body',1],['Right Leg','body',1],['Eyes','eyes',1],['Mouth','mouth',1],['Ears','body',1],['Glasses','glasses',1],['Clothing','cloth',1],['Ornaments','orn',1],['Fabric','fabric',1],['Size','size',1],['Details','info']];
const TITLE={body:'Body shape',cloth:'Clothing',glasses:'Glasses',eyes:'Eyes',mouth:'Mouth',size:'Height & size',orn:'Ornaments',fabric:'Fabric & colour',info:'Name & message'};
const ICON={tee:'👕',hoodie:'🧥',sweater:'🧶',dress:'👗',shorts:'🩳',trousers:'👖',jacket:'🧥',none:'∅',round:'◯',square:'▢',sun:'🕶',bow:'🎀',hat:'🎩',cap:'🧢',scarf:'🧣',badge:'🏅',shoes:'👟',bag:'👜',tall:'↕',chubby:'↔',pointy:'▲',floppy:'〰'};
function sel(o){const v=S[o[1]];return Array.isArray(v)?v.includes(o[2]):v===o[2]}
function pick(o){const k=o[1],v=o[2];if(k=='acc'){const g=CAT.group(v);S.acc=S.acc.includes(v)?S.acc.filter(x=>x!=v):S.acc.filter(x=>CAT.group(x)!=g).concat(v)}else if(k=='hat')S.hat=S.hat==v?'none':v;else S[k]=v}
function panel(){$('#ptitle').textContent=TITLE[cat];const w=$('#opts');w.innerHTML='';$$('#tree div').forEach(d=>d.classList.toggle('on',d.dataset.c==cat));
if(cat=='info'){infoPanel(w);return}
const ur=document.createElement('div');ur.className='urow';ur.innerHTML=`<button class="t" id="pundo" ${hist.length?'':'disabled'}>↶ Undo</button><button class="t" id="predo" ${fut.length?'':'disabled'}>↷ Redo</button>`;w.append(ur);
ur.children[0].onclick=()=>$('#undo').click();ur.children[1].onclick=()=>$('#redo').click();
const L=OPT[cat],subs=[...new Set(L.map(o=>o[4]).filter(Boolean))];
if(subs.length>1){const f=document.createElement('div');f.className='subs';['All',...subs].forEach(n=>{const b=document.createElement('button');b.className='t'+((SUB[cat]||'All')==n?' on':'');b.textContent=n+(n=='All'?'':' ('+L.filter(o=>o[4]==n).length+')');b.onclick=()=>{SUB[cat]=n;panel()};f.append(b)});w.append(f)}
const sf=SUB[cat]||'All';
L.filter(o=>sf=='All'||!o[4]||o[4]==sf).forEach(o=>{const b=document.createElement('button');b.className='opt'+(sel(o)?' sel':'');const th=o[5]?CAT.thumb(o[5]):null;
b.innerHTML=`<i style="${th?th.css:(o[3]?'background:'+o[3]:'')}">${th?th.icon:(o[3]&&o[1]!='cloth'?'':(ICON[o[2]]||''))}</i>${o[0]}`;b.title=o[0];b.onclick=()=>{push();pick(o);apply()};w.append(b)})}
function push(){hist.push(JSON.stringify(S));fut=[]}
function apply(){build();panel();syncCfg();$('#stat').textContent=window.cur?'Editing: '+(M.name||'saved design'):'Unsaved new design';
$('#priceBtn').textContent='Est. '+fmtPrice(calcPrice(S,'scratch').total);
$('#sum').textContent=`${S.body}/${S.ears} ears · ${(CAT.get(S.cloth)||{name:'no outfit'}).name} · ${S.glasses} glasses · ${S.fab} · ${[S.hat!='none'?S.hat:null,...S.acc].filter(Boolean).join(',')||'no ornaments'} · ${S.size}cm`}
$('#tree').innerHTML=TREE.map(t=>`<div class="${t[2]?'i':''}" data-c="${t[1]}">${t[0]}</div>`).join('');
$('#tree').onclick=e=>{const c=e.target.dataset.c;if(c){cat=c;panel()}};
$('#undo').onclick=()=>{if(hist.length){fut.push(JSON.stringify(S));S=JSON.parse(hist.pop());apply()}};
$('#redo').onclick=()=>{if(fut.length){hist.push(JSON.stringify(S));S=JSON.parse(fut.pop());apply()}};
$('#reset').onclick=()=>{push();S={...DEF,acc:[]};apply()};
$('#save').onclick=()=>{if(!M.name)M.name=prompt('Name your plushie','My Plushie')||'My Plushie';syncCfg();persist('Draft');apply();$('#stat').textContent='Saved ✓'};
$('#priceBtn').onclick=()=>showReceipt(S,'scratch',M.name||'My plushie');
$('#exit').onclick=()=>go('dash');

/* three.js */
let R,SC,CAM,CT,G,GR=[],mats=[],mode='real';
function fabTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#888';x.fillRect(0,0,256,256);
for(let i=0;i<9000;i++){const v=100+Math.random()*100|0;x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=1;const a=Math.random()*7,px=Math.random()*256,py=Math.random()*256;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*5,py+Math.sin(a)*5);x.stroke()}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t}
function init3d(){ready=true;const vp=$('#vp');
try{R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});}catch(e){vp.insertAdjacentHTML('afterbegin','<p style="padding:20px">WebGL is not available on this device.</p>');return}
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.outputEncoding=THREE.sRGBEncoding;vp.prepend(R.domElement);T.r=R;
SC=new THREE.Scene();SC.fog=new THREE.Fog(0x25272c,90,200);CAM=new THREE.PerspectiveCamera(40,1,.1,400);CAM.position.set(0,22,62);
CT=new THREE.OrbitControls(CAM,R.domElement);CT.target.set(0,12,0);CT.enableDamping=true;CT.minDistance=25;CT.maxDistance=130;CT.maxPolarAngle=1.52;
SC.add(new THREE.HemisphereLight(0xffffff,0x555566,.7));
const L=new THREE.DirectionalLight(0xfff4e6,1.1);L.position.set(25,50,35);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-40,right:40,top:40,bottom:-40,far:150});L.shadow.radius=6;SC.add(L);
const fl=new THREE.DirectionalLight(0xaaccff,.35);fl.position.set(-30,15,-20);SC.add(fl);
const gnd=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.ShadowMaterial({opacity:.4}));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;SC.add(gnd);
const grid=new THREE.GridHelper(200,100,0x6a7080,0x3c404a);grid.position.y=.01;SC.add(grid);
const g2=new THREE.GridHelper(200,20,0x9aa0b0,0x9aa0b0);g2.material.opacity=.35;g2.material.transparent=true;SC.add(g2);
const ax=new THREE.AxesHelper(30);ax.position.set(-45,.05,-45);SC.add(ax);GR=[grid,g2,ax];
G=new THREE.Group();SC.add(G);window.TEX=fabTex();
new ResizeObserver(resize).observe(vp);addEventListener('resize',resize);
(function loop(){requestAnimationFrame(loop);if(!$('#studio').classList.contains('hidden')){CT.update();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)idle();R.render(SC,CAM)}})();
$$('[data-v]').forEach(b=>b.onclick=()=>{const d=CAM.position.distanceTo(CT.target),p={f:[0,22,62],s:[62,22,0],b:[0,22,-62],r:[0,22,62]}[b.dataset.v];CAM.position.set(...p);CT.target.set(0,12*S.size/25,0);CT.update()});
$$('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;setMode()})}
function resize(){if(!R)return;const v=$('#vp');R.setSize(v.clientWidth,v.clientHeight);CAM.aspect=v.clientWidth/Math.max(1,v.clientHeight);CAM.updateProjectionMatrix()}
function setMode(){$$('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode==mode));mats.forEach(m=>{m.wireframe=mode=='wire';if(m.userData.base&&!m.userData.noCol)m.color.set(mode=='mat'?m.userData.mc:m.userData.base)})}
let RIG={};
function idle(){const t=performance.now()/1000,r=RIG;if(!r.head)return;
r.spine.scale.set(1+Math.sin(t*1.8)*.01,1+Math.sin(t*1.8)*.015,1);
r.head.rotation.z=Math.sin(t*.9)*.05;r.head.rotation.y=Math.sin(t*.6)*.12;
r.aL.rotation.z=-.35+Math.sin(t*1.3)*.06;r.aR.rotation.z=.35-Math.sin(t*1.3+1)*.06;
r.eyes.forEach(e=>e.scale.y=(t%4)>3.88?.1:1);
const d=t-(r.bt||-9);r.root.position.y=d<.7?Math.abs(Math.sin(d*Math.PI/.35))*2*(1-d/.7):0;
if(d<.7)r.head.rotation.z+=Math.sin(d*20)*.15*(1-d/.7)}
/* fibre texture (same idea as the start page teddy): tinted by the fabric colour */
function furMap(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,512);x.lineCap='round';
for(let i=0;i<9000;i++){const px=Math.random()*512,py=Math.random()*512,a=Math.random()*6.28,l=3+Math.random()*7;x.strokeStyle=Math.random()<.5?'#ffffff':'#d6cccc';x.globalAlpha=.12+Math.random()*.2;x.lineWidth=.8+Math.random()*1.2;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function build(){if(!R)return;while(G.children.length)G.remove(G.children[0]);mats=[];
if(!window._cl){window._cl=1;$('#vp').addEventListener('click',()=>{RIG.bt=performance.now()/1000})}
if(!window.FM)window.FM=furMap();
const FU=CAT.fur(S.fab),FAB=[FU.r,FU.b];FM.wrapS=FM.wrapT=THREE.RepeatWrapping;FM.repeat.set(FU.rep,FU.rep);
const M=(c,o={})=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:o.r??FAB[0],bumpMap:o.plain?null:TEX,bumpScale:o.plain?0:FAB[1],map:o.plain?null:FM,side:o.side||0});m.userData={base:c,mc:c,noCol:o.noCol};mats.push(m);return m};
const add=(p,g,m,x,y,z,sc)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(sc)o.scale.set(...sc);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const sp=(r,s=48)=>new THREE.SphereGeometry(r,s,s/2),PL={plain:1,noCol:1},u=6,A=S.acc,es=S.eyeSize;
const bone=(n,p,x,y,z)=>{const b=new THREE.Bone();b.name=n;b.position.set(x,y,z);p.add(b);return b};
/* soft, slightly lumpy ellipsoid (handmade look) */
const ell=(p,m,r,sx,sy,sz,x,y,z,sg=32)=>{const g=new THREE.SphereGeometry(r,sg,sg),ps=g.attributes.position,v=new THREE.Vector3();
for(let i=0;i<ps.count;i++){v.fromBufferAttribute(ps,i);const qx=v.x/r,qy=v.y/r,qz=v.z/r,n=1+.022*Math.sin(qx*7.1+qy*3.3)*Math.cos(qz*6.2+qx*2.1);ps.setXYZ(i,v.x*n,v.y*n,v.z*n)}
g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const root=new THREE.Group();G.add(root);
const [bw,bh,bd]={round:[1.05,1.08,.95],tall:[.95,1.25,.88],chubby:[1.22,1,1.12]}[S.body],hs={round:1,tall:.98,chubby:1.08}[S.body];
const Bx=bw*u,By=bh*u,Bz=bd*u,px=bw/1.05,py=bh/1.08,pz=bd/.95;
const fc=new THREE.Color(S.fabric),hex=c=>'#'+c.getHexString();
const fab=M(S.fabric),light=M(hex(fc.clone().lerp(new THREE.Color('#fff'),.55))),acc=M(hex(fc.clone().lerp(new THREE.Color('#fff'),.35).lerp(new THREE.Color('#ff9fb8'),.22))),dark=M('#2b2233',{...PL,r:.3}),thread=M('#e0667f',{...PL,r:.9});
const cheek=M('#ff9fb3',{...PL,r:1});cheek.transparent=true;cheek.opacity=.75;
const hips=bone('hips',root,0,0,0),spine=bone('spine',hips,0,2+By,0),head=bone('head',spine,0,(bh+.17)*u,0),aB={},lg={};
/* body, belly patch with stitching */
ell(spine,fab,u,bw,bh,bd,0,0,0,40);
ell(spine,light,.7*u,.9*px,py,.3,0,-.08*u*py,.82*u*pz);
const ring=new THREE.Group(),dg=new THREE.BoxGeometry(.075*u,.022*u,.022*u);
for(let i=0;i<28;i++){const a=i/28*6.283,d=new THREE.Mesh(dg,thread);d.position.set(Math.cos(a)*.66*u,Math.sin(a)*.74*u,0);d.rotation.z=a+1.5708;ring.add(d)}
ring.scale.set(px,py,1);ring.position.set(0,-.08*u*py,1.0*u*pz);spine.add(ring);
/* legs with paw pads and arms */
[-1,1].forEach(s=>{const lb=bone(s<0?'legL':'legR',hips,s*.62*u*px,.418*u,0);lg[s]=lb;
ell(lb,fab,.44*u,1,.95,1.15,0,0,.3*u);ell(lb,acc,.26*u,1,1.1,.3,s*.02*u,0,.78*u,24).rotation.x=-.15;
const ab=bone(s<0?'armL':'armR',spine,s*1.0*u*px,.4*u*py,.15*u);ab.rotation.z=s*.35;aB[s]=ab;
ell(ab,fab,.3*u,.85,1.5,.85,s*.06*u,-.38*u,0);ell(ab,acc,.14*u,1,1,.4,s*.06*u,-.78*u,.2*u,16)});
/* head, muzzle, nose, mouth */
ell(head,fab,.9*u,1.12*hs,.96,hs,0,.52*u,0,48);
const face=new THREE.Group();face.scale.set(hs,1,hs);head.add(face);
ell(face,light,.38*u,1.15,.82,.7,0,.28*u,.78*u);ell(face,dark,.12*u,1.2,.85,.7,0,.42*u,1.08*u,20);
const V=(x,y,z)=>new THREE.Vector3(x*u,y*u,z*u),tube=(pts,r=.017)=>{const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,r*u,6),dark);t.castShadow=true;face.add(t)},mo=S.mouth;
if(mo=='smile'){tube([V(-.2,.2,1),V(-.09,.12,1.06),V(0,.2,1.07),V(.09,.12,1.06),V(.2,.2,1)]);tube([V(0,.37,1.08),V(0,.2,1.07)],.015)}
else if(mo=='happy'){ell(face,dark,.14*u,1.4,.8,.4,0,.16*u,1.04*u,16);ell(face,M('#ff7a8a',PL),.08*u,1.3,.6,.4,0,.12*u,1.06*u,12)}
else if(mo=='wow')ell(face,dark,.1*u,1,1.3,.5,0,.15*u,1.05*u,16);
else{tube([V(-.18,.17,1.01),V(-.05,.12,1.06),V(.08,.14,1.06),V(.2,.24,1)]);tube([V(0,.37,1.08),V(0,.2,1.07)],.015)}
/* flat glossy eyes, cheeks, ears */
const eyes=[];
[-1,1].forEach(s=>{const eg=new THREE.Group();eg.position.set(s*.42*u,.62*u,.86*u);eg.rotation.y=s*.42;face.add(eg);eyes.push(eg);
ell(eg,M(S.eye,{...PL,r:.2}),.115*u*es,1,1.25,.45,0,0,0,24);ell(eg,M('#0a0a0f',{...PL,r:.2}),.062*u*es,1,1.3,.5,0,-.005*u,.03*u,16);
ell(eg,new THREE.MeshBasicMaterial({color:0xffffff}),.03*u*es,1,1,.5,.035*u*es,.06*u*es,.06*u,10);
ell(face,cheek,.15*u,1.3,.85,.2,s*.66*u,.3*u,.74*u,16).rotation.y=s*.65;
if(S.ears=='pointy'){const th=-s*.34,cx=s*.6*u,cy=1.4*u,h=.58*u,c=add(head,new THREE.ConeGeometry(.34*u,h,32),fab,cx,cy,-.04*u);c.rotation.z=th;c.scale.z=.55;
ell(head,fab,.05*u,1,1,.6,cx-Math.sin(th)*h/2,cy+Math.cos(th)*h/2,-.04*u,12);
ell(head,acc,.17*u,.8,1.35,.35,cx-Math.sin(th)*.05*u,cy-.04*u,.115*u,20).rotation.z=th}
else if(S.ears=='round'){ell(head,fab,.3*u,1,1,.62,s*.78*u,1.2*u,-.05*u);ell(head,acc,.18*u,1,1,.4,s*.78*u,1.2*u,.09*u,20)}
else{ell(head,fab,.3*u,.55,1.75,.55,s*.95*u,.78*u,-.05*u).rotation.z=s*.18;ell(head,acc,.2*u,.35,1.3,.3,s*.93*u,.78*u,.12*u,20).rotation.z=s*.18}});
/* forehead stitch */
for(let j=0;j<5;j++){const y=1+j*.055,xx=.1+j*.012,zz=.9*Math.sqrt(Math.max(0,1-(xx/1.008)**2-((y-.52)/.864)**2))+.012,d=new THREE.Mesh(new THREE.BoxGeometry(.02*u,.065*u,.02*u),thread);d.position.set(xx*u*hs,y*u,zz*u*hs);d.rotation.x=-.3;head.add(d)}
root.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(root),k=S.size/box.max.y,bs=box.getSize(new THREE.Vector3());
/* ---- clothes: separate garments that sit on top of the body ---- */
const CS=CAT.get(S.cloth)||{},cc=CS.c||'#fff',C=CS.type||'none',Sx=Bx*1.08,Sy=By*1.08,Sz=Bz*1.08,CL=(o={})=>{const m=M(CS.p?'#ffffff':cc,{plain:1,r:.9,...o});if(CS.p)m.map=CAT.pat(CS.p,cc,CS.c2);return m};
const shell=(t0,len)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,48,24,0,6.2832,t0,len),CL());m.scale.set(Sx,Sy,Sz);m.castShadow=true;spine.add(m);return m};
const torusRing=(par,R,tube,mat,x,y,z,sz)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(R,tube,10,48),mat);t.rotation.x=Math.PI/2;t.scale.set(1,sz,1);t.position.set(x,y,z);t.castShadow=true;par.add(t);return t};
const onShell=(th,tube)=>torusRing(spine,Math.sin(th)*Sx,tube,CL(),0,Math.cos(th)*Sy,0,Sz/Sx);
const sleeve=(len,top,bot,y)=>[-1,1].forEach(s=>{add(aB[s],new THREE.CylinderGeometry(top,bot,len,24,1,true),CL({side:2}),s*.06*u,y,0);torusRing(aB[s],bot,.28,CL(),s*.06*u,y-len/2,0,1)});
if(C=='tee'){shell(.5,1.6);onShell(.5,.35);onShell(2.1,.3);if(CS.sl==2)sleeve(4.4,1.95,1.5,-2);else sleeve(2.6,1.95,1.8,-1.3);if(CS.collar)onShell(.45,.55)}
if(C=='sweater'||C=='hoodie'||C=='jacket'){shell(.5,2);onShell(.5,C=='sweater'?.6:.4);onShell(2.5,.45);sleeve(4.4,1.95,1.5,-2)}
if(C=='hoodie'){torusRing(spine,3.9,1.3,CL(),0,.98*Sy,-.35*u,1).rotation.x=1.25;ell(spine,M(hex(new THREE.Color(cc).multiplyScalar(.85)),{plain:1,r:.9}),.34*u,1.4,.5,.22,0,-.42*Sy,Sz*.91+.02*u,24)}
if(C=='jacket'){const zm=M('#f4f4f4',{...PL,r:.5});for(let a=.6;a<2.25;a+=.2){const z=add(spine,new THREE.BoxGeometry(.22*u,1.5,.12*u),zm,0,Math.cos(a)*Sy,Math.sin(a)*Sz+.02*u);z.rotation.x=Math.atan2(Math.cos(a)*Sz,-Math.sin(a)*Sy)}}
if(C=='dress'){const fl=CS.f||1.5,ln=CS.l||5.6;shell(.5,1.1);onShell(.5,.3);onShell(1.6,.3);const sk=add(spine,new THREE.CylinderGeometry(Sx,Sx*fl,ln,40,1,true),CL({side:2}),0,-.03*Sy-ln/2,0);sk.scale.z=Sz/Sx*.95;torusRing(spine,Sx*fl,.3,CL(),0,-.03*Sy-ln,0,Sz/Sx*.95);if(CS.sl)sleeve(CS.sl==1?2.6:4.4,1.95,CS.sl==1?1.8:1.5,CS.sl==1?-1.3:-2);if(CS.tier)torusRing(spine,Sx*(1+(fl-1)*.55),.25,CL(),0,-.03*Sy-ln*.5,0,Sz/Sx*.95)}
if(C=='shorts'||C=='pants'){shell(2,1.14);onShell(2,.38);const len=C=='pants'?2.4:1.25,rx=2.64*1.12,ry=2.51*1.12,rz=3.04*1.12;
[-1,1].forEach(s=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,18,0,6.2832,0,len),CL());m.scale.set(rx,ry,rz);m.position.set(0,0,.3*u);m.castShadow=true;lg[s].add(m);torusRing(lg[s],Math.sin(len)*rx,.22,CL(),0,Math.cos(len)*ry,.3*u,rz/rx)})}
const X={THREE,M,add,ell,torusRing,spine,head,lg,aB,u,Bx,By,Bz,px,py,pz,Sx,Sy,Sz,hs,PL,CS};
CAT.extra(CS.x,X);if(S.glasses!='none')CAT.glasses(S.glasses,X);if(S.hat&&S.hat!='none')CAT.hat(S.hat,X);A.forEach(id=>CAT.acc(id,X));
root.scale.setScalar(k);
$('#dims').innerHTML=`HEIGHT: ${S.size} CM<br>WIDTH: ${(bs.x*k).toFixed(1)} CM<br>DEPTH: ${(bs.z*k).toFixed(1)} CM`;
CT.target.set(0,S.size/2,0);RIG={root,spine,head,aL:aB[-1],aR:aB[1],eyes,bt:RIG.bt};setMode()}


/* ---- connection to the rest of the site (customer pages share cfg / persist from common.js) ---- */
function loadS(){const c=cfg||{},p={};Object.keys(DEF).forEach(k=>{if(c[k]!==undefined)p[k]=c[k]});S=JSON.parse(JSON.stringify({...DEF,...p}));
 M={name:c.name||'',pers:c.pers||'Cuddly',msg:c.msg||''};
 const OK={body:['round','tall','chubby'],ears:['pointy','round','floppy'],mouth:['smile','happy','wow','smirk'],glasses:CAT.ids('glasses'),cloth:CAT.ids('cloth'),hat:CAT.ids('hat'),fab:CAT.ids('fab')};
 Object.keys(OK).forEach(k=>{if(!OK[k].includes(S[k]))S[k]=DEF[k]});
 if(!(S.size>=15&&S.size<=45))S.size=DEF.size;if(typeof S.eyeSize!=='number')S.eyeSize=1;
 if(!/^#[0-9a-f]{6}$/i.test(S.eye))S.eye=DEF.eye;if(!/^#[0-9a-f]{6}$/i.test(S.fabric))S.fabric=DEF.fabric;if(!Array.isArray(S.acc))S.acc=[];CAT.normalise(S)}
function syncCfg(){cfg=Object.assign(JSON.parse(JSON.stringify(S)),{name:M.name,pers:M.pers,msg:M.msg});saveCfg()}
function infoPanel(w){$('#ptitle').textContent=TITLE.info;
 w.innerHTML='<div style="grid-column:1/-1"><label>Name</label><input id="nm" placeholder="Mr. Buttons"><label>Personality</label><select id="pers"><option>Cuddly</option><option>Playful</option><option>Sleepy</option><option>Brave</option><option>Shy</option></select><label>Message</label><textarea id="msg" rows="3" placeholder="A note on the plushie’s tag"></textarea></div>';
 $('#nm').value=M.name;$('#pers').value=M.pers;$('#msg').value=M.msg;
 $('#nm').oninput=e=>{M.name=e.target.value;syncCfg()};$('#pers').onchange=e=>{M.pers=e.target.value;syncCfg()};$('#msg').oninput=e=>{M.msg=e.target.value;syncCfg()}}
/* picture of the plushie for dashboard cards, validation and admin review */
function snap(w){if(!R)return null;const gv=GR.map(o=>o.visible),bg=SC.background,fg=SC.fog,p=CAM.position.clone(),t=CT.target.clone();
 GR.forEach(o=>o.visible=false);SC.background=new THREE.Color(0xf3e8f5);SC.fog=null;
 CAM.position.set(0,S.size*.7,S.size*2.2+25);CAM.lookAt(0,S.size/2,0);R.render(SC,CAM);
 const k=document.createElement('canvas');k.width=k.height=w;const x=k.getContext('2d'),s=R.domElement,q=Math.min(s.width,s.height);
 x.fillStyle='#f3e8f5';x.fillRect(0,0,w,w);x.drawImage(s,(s.width-q)/2,(s.height-q)/2,q,q,0,0,w,w);
 GR.forEach((o,i)=>o.visible=gv[i]);SC.background=bg;SC.fog=fg;CAM.position.copy(p);CT.target.copy(t);CT.update();R.render(SC,CAM);return k.toDataURL('image/jpeg',.8)}
window.snap=snap;
window.toValidate=function(){syncCfg();if(R)ssSet('myop_thumb',snap(320));go('validate')};
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$('#studio').classList.contains('hidden'))return;const k=e.key.toLowerCase();if(k=='z'&&!e.shiftKey){$('#undo').click();e.preventDefault()}else if(k=='y'||(k=='z'&&e.shiftKey)){$('#redo').click();e.preventDefault()}});
/* start */
loadS();
if(typeof THREE==='undefined'||!THREE.OrbitControls){$('#vp').insertAdjacentHTML('afterbegin','<p style="padding:20px">Three.js could not load. Please check your internet connection.</p>')}
else{hist=[];fut=[];init3d();cat='body';apply();resize()}
})();
