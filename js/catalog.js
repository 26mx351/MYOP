/* MYOP catalogue: colours, fur types, dresses, tops, hats, glasses and accessories, plus their 3D builders. */
(function(g){
var C={},LIST={},BY={},PC={},TX={},AL={dress:'dress01',tee:'tee01',hoodie:'hoodie01',sweater:'sweater01',shorts:'shorts01',pants:'pants01',jacket:'jacket01',bow:'bow01',scarf:'scarf01',badge:'badge01',shoes:'shoes01',bag:'bag01',hat:'hat01'};
function add(cat,o){o.cat=cat;(LIST[cat]=LIST[cat]||[]).push(o);BY[o.id]=o}
function id(p,n){return p+(n<10?'0':'')+n}
function get(i){return BY[i]||BY[AL[i]]}
/* 20 fabric colours */
var COL=[['Rose','#ffb4c4'],['Blush','#ffd9e0'],['Peach','#ffcfb0'],['Apricot','#ffbf8a'],['Butter','#ffe9a8'],['Lemon','#fff29a'],['Mint','#bfe8d4'],['Sage','#a9cfa0'],['Sky','#a9d6f5'],['Blue','#7db4f0'],['Periwinkle','#a9b4f5'],['Lavender','#c9b8ff'],['Lilac','#dcc1f0'],['Coral','#ff8a7a'],['Cream','#fff0d6'],['Caramel','#d9a56b'],['Cocoa','#8a5a3c'],['Grey','#c7c3cc'],['Charcoal','#5a5560'],['White','#ffffff']];
/* 15 fur and fabric types: roughness, bump strength, fibre scale */
var FUR=[['minky','Minky',.95,.9,3],['velvet','Velvet',.55,.35,4],['fur','Short fur',1,2.2,3],['longfur','Long fur',1,3.2,2],['shag','Shaggy',1,3.8,1.6],['fleece','Fleece',.9,1.1,5],['sherpa','Sherpa',1,2.6,3.5],['terry','Terry cloth',.85,1.8,6],['cord','Corduroy',.8,1.3,8],['cashmere','Cashmere',.7,.5,4],['angora','Angora',1,2.8,2.5],['rabbit','Faux rabbit',1,2.4,2.2],['mohair','Mohair',1,3,2],['boucle','Bouclé',.95,2,7],['teddy','Teddy',1,1.6,4]].map(function(f){return{id:f[0],name:f[1],r:f[2],b:f[3],rep:f[4]}});
C.fur=function(i){return FUR.filter(function(f){return f.id===i})[0]||FUR[0]};
/* dresses: 8 styles x 5 colourways = 40 */
var DP=[['Rose','#ffb4c4'],['Lilac Dot','#c9b8ff','#ffffff','dots'],['Mint Stripe','#bfe8d4','#ffffff','stripes'],['Sunny Star','#ffe9a8','#ff8a7a','stars'],['Cherry Check','#ff8a8a','#ffffff','check']];
var DS=[['A-line',1.5,5.6,1,0],['Skater',1.75,3.6,0,0],['Ball Gown',2.3,7.4,0,1],['Tutu',2.15,2.6,0,1],['Pinafore',1.35,4.4,0,0],['Sundress',1.45,5,0,0],['Party',1.9,4.2,1,1],['Princess',2.1,6.4,2,1]],n=0;
DS.forEach(function(s){DP.forEach(function(p){n++;add('cloth',{id:id('dress',n),name:p[0]+' '+s[0],sub:'Dresses',type:'dress',c:p[1],c2:p[2],p:p[3],f:s[1],l:s[2],sl:s[3],tier:s[4]})})});
/* tops, bottoms and themed outfits */
var P8=[['Rose','#ffb4c4'],['Sky','#a9d6f5'],['Mint','#bfe8d4'],['Butter','#ffe9a8'],['Lilac','#c9b8ff'],['Coral','#ff8a7a'],['Peach','#ffcfb0'],['Cream','#fff0d6']];
function many(sub,type,pre,label,rows,extra){rows.forEach(function(r,i){add('cloth',Object.assign({id:id(pre,i+1),name:r[0]+' '+label,sub:sub,type:type,c:r[1],c2:r[2],p:r[3]},extra||{}))})}
many('T-shirts','tee','tee','T-shirt',P8.concat([['Striped','#7db4f0','#ffffff','stripes'],['Polka','#ff8a7a','#ffffff','dots'],['Starry','#5b6fb0','#ffe9a8','stars'],['Heart','#ffb4c4','#ffffff','hearts']]));
many('Shirts','tee','shirt','Shirt',[['Gingham','#7db4f0','#ffffff','gingham'],['White','#ffffff'],['Sky','#a9d6f5'],['Pink','#ffb4c4'],['Green Check','#a9cfa0','#ffffff','check'],['Navy Stripe','#5b6fb0','#ffffff','stripes']],{sl:2,collar:1});
many('Hoodies','hoodie','hoodie','Hoodie',P8);
many('Sweaters','sweater','sweater','Sweater',P8.slice(0,4).concat([['Zigzag','#c9b8ff','#ffffff','zigzag'],['Snow','#5b6fb0','#ffffff','dots'],['Candy','#ff8a8a','#ffffff','stripes'],['Hearts','#ffd9e0','#e0667f','hearts']]));
many('Jackets','jacket','jacket','Jacket',[['Denim','#6c8ad6'],['Caramel','#c9774a'],['Mint','#bfe8d4'],['Black','#3a3340'],['Rose','#ffb4c4'],['Cream','#fff0d6']]);
many('Shorts','shorts','shorts','Shorts',[['Denim','#6c8ad6'],['Khaki','#d9c28f'],['Rose','#ffb4c4'],['Mint','#bfe8d4'],['Striped','#7db4f0','#fff','stripes'],['Floral','#ffd9e0','#e0667f','dots']]);
many('Trousers','pants','pants','Trousers',[['Navy','#5b6fb0'],['Denim','#6c8ad6'],['Cream','#fff0d6'],['Olive','#a9b48a'],['Check','#c9774a','#fff','check'],['Black','#3a3340']]);
[['Pirate','tee','#ffffff','#e8554e','stripes','belt'],['Chef','jacket','#ffffff','#ffffff',0,'apron'],['Wizard','sweater','#7a56c9','#7a56c9',0,'cape'],['Superhero','tee','#e8554e','#5b6fb0',0,'cape'],['Astronaut','hoodie','#f4f4f4','#5aa9e6',0,'belt'],['Explorer','jacket','#a9b48a','#8a5a3c',0,'belt'],['Prince','jacket','#5b6fb0','#e8554e',0,'cape'],['Farmer','pants','#6c8ad6','#e8554e','check','belt'],['Sailor','tee','#ffffff','#5b6fb0','stripes','tie'],['Fairy','dress','#e8d8ff','#ffb4c4',0,'cape']].forEach(function(t,i){
 var o={id:id('theme',i+1),name:t[0]+' Outfit',sub:'Themed',type:t[1],c:t[2],c2:t[3],p:t[4]||undefined,x:t[5]};if(t[1]=='dress'){o.f=1.9;o.l=4.4;o.sl=0}add('cloth',o)});
/* glasses (10) */
[['round','Round','#2b2233'],['oval','Oval','#a67bf0'],['square','Square','#2b2233'],['hex','Hexagon','#d9a56b'],['oversized','Oversized','#ff6f91'],['cat','Cat-eye','#e8554e'],['heart','Heart','#ff6f91'],['star','Star','#ffd23f'],['aviator','Aviator','#d9a56b'],['sun','Sunglasses','#2b2233']].forEach(function(s){add('glasses',{id:s[0],name:s[1],shape:s[0],c:s[2]})});
/* hats: 15 shapes x 2 colourways = 30 */
var HK=[['top','Top Hat','🎩',[['Black','#2b2233','#ffd23f'],['Purple','#7a56c9','#ffd23f']]],['beanie','Beanie','🧢',[['Rose','#ffb4c4','#ffffff'],['Sky','#7db4f0','#ffffff']]],['cap','Baseball Cap','🧢',[['Red','#e8554e','#ffffff'],['Navy','#5b6fb0','#ffffff']]],['bucket','Bucket Hat','👒',[['Mint','#bfe8d4','#ffffff'],['Sand','#e9d5a8','#8a5a3c']]],['sun','Sun Hat','👒',[['Straw','#f2d58a','#ff8a7a'],['White','#ffffff','#7db4f0']]],['beret','Beret','🎨',[['Red','#e8554e','#e8554e'],['Lilac','#c9b8ff','#c9b8ff']]],['party','Party Hat','🎉',[['Pink','#ff6f91','#ffd23f'],['Teal','#3fbf8f','#ffffff']]],['crown','Crown','👑',[['Gold','#ffd23f','#ffb300'],['Rose Gold','#f0b3a0','#ff8a7a']]],['wizard','Wizard Hat','🧙',[['Violet','#7a56c9','#ffd23f'],['Midnight','#2b3a67','#ffd23f']]],['chef','Chef Hat','👨‍🍳',[['White','#ffffff','#ffffff'],['Cream','#fff0d6','#fff0d6']]],['cowboy','Cowboy Hat','🤠',[['Brown','#a56a3a','#ffd23f'],['Tan','#d9b98a','#8a5a3c']]],['cat','Cat Ears','🐱',[['Black','#2b2233','#ffb4c4'],['Ginger','#ff9a5c','#ffb4c4']]],['bunny','Bunny Ears','🐰',[['White','#ffffff','#ffb4c4'],['Grey','#c7c3cc','#ffb4c4']]],['flower','Flower Crown','🌸',[['Spring','#ffb4c4','#ffe9a8'],['Lavender','#c9b8ff','#ffffff']]],['santa','Santa Hat','🎅',[['Red','#e8554e','#ffffff'],['Green','#3f9a5a','#ffffff']]]],hn=0;
HK.forEach(function(h){h[3].forEach(function(w){hn++;add('orn',{id:id('hat',hn),name:h[1]+' ('+w[0]+')',sub:'Hats',kind:'hat',k:h[0],c:w[1],c2:w[2],icon:h[2]})})});
/* other accessories */
var AC=[['#ff6f91','Rose'],['#a67bf0','Violet'],['#ffd23f','Gold'],['#5aa9e6','Blue'],['#3fbf8f','Mint'],['#ff8a5c','Orange'],['#e8554e','Red'],['#2b2233','Black'],['#ffffff','White'],['#ffb4c4','Blush']];
AC.forEach(function(a,i){add('orn',{id:id('bow',i*2+1),name:a[1]+' Bow Tie',sub:'Bows',kind:'bow',c:a[0],sz:1,icon:'🎀'});add('orn',{id:id('bow',i*2+2),name:a[1]+' Big Bow',sub:'Bows',kind:'bow',c:a[0],sz:1.5,icon:'🎀'})});
AC.forEach(function(a,i){add('orn',{id:id('scarf',i+1),name:a[1]+' Scarf',sub:'Scarves',kind:'scarf',c:a[0],icon:'🧣'})});
[['stripes','#e8554e','Candy'],['dots','#5aa9e6','Dotty'],['check','#3fbf8f','Check'],['gingham','#ff6f91','Gingham'],['stars','#7a56c9','Starry']].forEach(function(p,i){add('orn',{id:id('scarf',11+i),name:p[2]+' Scarf',sub:'Scarves',kind:'scarf',c:p[1],c2:'#ffffff',p:p[0],icon:'🧣'})});
AC.slice(0,6).forEach(function(a,i){add('orn',{id:id('shoes',i*2+1),name:a[1]+' Sneakers',sub:'Shoes',kind:'shoes',c:a[0],icon:'👟'});add('orn',{id:id('shoes',i*2+2),name:a[1]+' Boots',sub:'Shoes',kind:'shoes',c:a[0],boot:1,icon:'🥾'})});
AC.slice(0,5).forEach(function(a,i){add('orn',{id:id('bag',i*2+1),name:a[1]+' Satchel',sub:'Bags',kind:'bag',c:a[0],icon:'👜'});add('orn',{id:id('bag',i*2+2),name:a[1]+' Backpack',sub:'Bags',kind:'bag',c:a[0],bp:1,icon:'🎒'})});
AC.slice(0,4).forEach(function(a,i){add('orn',{id:id('necklace',i*2+1),name:a[1]+' Beads',sub:'Necklaces',kind:'necklace',c:a[0],icon:'📿'});add('orn',{id:id('necklace',i*2+2),name:a[1]+' Pendant',sub:'Necklaces',kind:'necklace',c:a[0],pend:1,icon:'💎'})});
AC.slice(0,6).forEach(function(a,i){add('orn',{id:id('badge',i*2+1),name:a[1]+' Badge',sub:'Badges',kind:'badge',c:a[0],icon:'🏅'});add('orn',{id:id('badge',i*2+2),name:a[1]+' Star Badge',sub:'Badges',kind:'badge',c:a[0],star:1,icon:'⭐'})});
AC.slice(0,5).forEach(function(a,i){add('orn',{id:id('hair',i*2+1),name:a[1]+' Hair Flower',sub:'Hair',kind:'hair',c:a[0],icon:'🌸'});add('orn',{id:id('hair',i*2+2),name:a[1]+' Hair Ribbon',sub:'Hair',kind:'hair',c:a[0],rib:1,icon:'🎀'})});
var ICON={dress:'👗',tee:'👕',hoodie:'🧥',jacket:'🧥',sweater:'🧶',pants:'👖',shorts:'🩳',glasses:'👓'};
/* ---- lists for the studio ---- */
C.get=get;C.group=function(i){return String(i).replace(/\d+$/,'')};
C.ids=function(cat){var r=['none'].concat(LIST[cat==='fab'?'fab':cat]?LIST[cat].map(function(o){return o.id}):[]);if(cat==='fab')r=FUR.map(function(f){return f.id});if(cat==='cloth'||cat==='hat')Object.keys(AL).forEach(function(k){if(BY[AL[k]]&&BY[AL[k]].cat===(cat==='hat'?'orn':'cloth')&&(cat==='cloth'?BY[AL[k]].cat==='cloth':k==='hat'))r.push(k)});if(cat==='hat')r=['none'].concat(LIST.orn.filter(function(o){return o.kind==='hat'}).map(function(o){return o.id}));return r};
C.normalise=function(S){var a=(S.acc||[]).slice(),h=S.hat||'none';a=a.filter(function(x){if(x==='hat'){h='hat01';return false}return !!get(x)&&get(x).kind!=='hat'});if(!get(h)&&h!=='none')h='none';S.hat=h;S.acc=a;return S};
C.opts=function(){var f=function(l,key){return l.map(function(o){return[o.name,key||'cloth',o.id,o.c,o.sub,o]})};
 return{cloth:[['None','cloth','none']].concat(f(LIST.cloth)),glasses:[['None','glasses','none']].concat(f(LIST.glasses,'glasses')),
 orn:[['No hat','hat','none',null,'Hats']].concat(LIST.orn.map(function(o){return[o.name,o.kind==='hat'?'hat':'acc',o.id,o.c,o.sub,o]})),
 fabric:COL.map(function(c){return[c[0],'fabric',c[1],c[1],'Colours']}).concat(FUR.map(function(x){return[x.name,'fab',x.id,'#e9d5c0','Fur & fabric',{fur:1}]}))}};
C.counts=function(){var r={};Object.keys(LIST).forEach(function(k){LIST[k].forEach(function(o){r[o.sub||k]=(r[o.sub||k]||0)+1})});r.Colours=COL.length;r['Fur & fabric']=FUR.length;return r};
C.all=function(){var r=[];Object.keys(LIST).forEach(function(k){LIST[k].forEach(function(o){var w=/^(hoodie|jacket|dress|theme)/.test(o.id)||o.kind==='hat'||o.kind==='shoes'||o.kind==='bag'?1:0;r.push({type:k==='orn'?o.kind:k,name:o.name,value:o.id,sub:o.sub,color:o.c,complexity_weight:/^(hoodie|jacket|dress|theme)/.test(o.id)?2:w})})});COL.forEach(function(c){r.push({type:'fabric_colour',name:c[0],value:c[1],complexity_weight:0})});FUR.forEach(function(f){r.push({type:'fabric',name:f.name,value:f.id,complexity_weight:/fur|shag|angora|rabbit|mohair/.test(f.id)?2:/velvet|boucle|sherpa|cashmere/.test(f.id)?1:0})});return r};
/* ---- patterns ---- */
function star(R,r){var s=new THREE.Shape();for(var i=0;i<10;i++){var a=Math.PI/2+i*Math.PI/5,q=i%2?r:R;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q)}return s}
function heart(s){var h=new THREE.Shape();h.moveTo(0,-s);h.bezierCurveTo(-s*1.3,-s*.1,-s*.9,s*.9,0,s*.45);h.bezierCurveTo(s*.9,s*.9,s*1.3,-s*.1,0,-s);return h}
function patCanvas(p,c1,c2){var k=p+c1+c2;if(PC[k])return PC[k];var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');x.fillStyle=c1;x.fillRect(0,0,64,64);x.fillStyle=c2;x.strokeStyle=c2;x.lineWidth=6;
 if(p=='dots'){[[16,16],[48,48]].forEach(function(a){x.beginPath();x.arc(a[0],a[1],7,0,6.3);x.fill()})}
 else if(p=='stripes'){x.fillRect(0,0,64,16);x.fillRect(0,32,64,16)}else if(p=='check'){x.fillRect(0,0,32,32);x.fillRect(32,32,32,32)}
 else if(p=='gingham'){x.globalAlpha=.45;x.fillRect(0,16,64,16);x.fillRect(16,0,16,64)}
 else if(p=='zigzag'){x.beginPath();for(var i=0;i<=4;i++)x.lineTo(i*16,i%2?20:44);x.stroke()}
 else if(p=='hearts'){x.font='26px sans-serif';x.fillText('♥',6,26);x.fillText('♥',36,58)}
 else if(p=='stars'){x.font='26px sans-serif';x.fillText('★',6,26);x.fillText('★',36,58)}
 return PC[k]=c}
C.pat=function(p,c1,c2){var k=p+c1+c2;if(!TX[k]){var t=new THREE.CanvasTexture(patCanvas(p,c1,c2||'#ffffff'));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,4);t.encoding=THREE.sRGBEncoding;TX[k]=t}return TX[k]};
C.thumb=function(o){if(o.fur)return{css:'background:linear-gradient(135deg,#fff8,#0002),#e9d5c0',icon:'🧸'};var css=o.p?'background:url('+patCanvas(o.p,o.c,o.c2||'#ffffff').toDataURL()+') center/30px':'background:'+(o.c||'#eee');return{css:css,icon:o.icon||ICON[o.type]||ICON[o.cat]||''}};
/* ---- 3D builders. X is the context the studio passes in (materials, bones, sizes). ---- */
function pm(X,o,r){var m=X.M(o.p?'#ffffff':o.c,{plain:1,r:r||.8});if(o.p)m.map=C.pat(o.p,o.c,o.c2);return m}
C.hat=function(i,X){var o=get(i);if(!o||o.kind!=='hat')return;var T=X.THREE,u=X.u,H=X.head,m=X.M(o.c,{plain:1,r:.85}),m2=X.M(o.c2,{plain:1,r:.7}),y=1.3*u,a=X.add,e=X.ell;
 var cyl=function(r1,r2,h,yy,mt,xx){return a(H,new T.CylinderGeometry(r1*u,r2*u,h*u,40),mt||m,(xx||0)*u,yy,0)},dome=function(r,yy){return a(H,new T.SphereGeometry(r*u,32,16,0,6.2832,0,1.5),m,0,yy,0)},ring=function(r,t,yy,mt){X.torusRing(H,r*u,t*u,mt||m2,0,yy,0,1)};
 switch(o.k){
 case'top':cyl(.6,.62,.08,y);cyl(.4,.44,.5,y+.29*u);cyl(.445,.445,.08,y+.1*u,m2);break;
 case'beanie':dome(.72,y-.2*u);ring(.7,.1,y-.08*u);e(H,m2,.16*u,1,1,1,0,y+.62*u,0);break;
 case'cap':dome(.68,y-.18*u);e(H,m2,.5*u,1.1,.1,.9,0,y-.1*u,.66*u);break;
 case'bucket':cyl(.5,.66,.42,y+.05*u);ring(.68,.07,y-.14*u,m);break;
 case'sun':cyl(1,1,.05,y-.08*u);cyl(.46,.5,.5,y+.16*u);ring(.5,.06,y-.02*u);break;
 case'beret':e(H,m,.7*u,1,.34,1,.1*u,y+.05*u,0);e(H,m2,.07*u,1,1,1,.1*u,y+.3*u,0);break;
 case'party':a(H,new T.ConeGeometry(.4*u,.95*u,32),m,0,y+.4*u,0);e(H,m2,.12*u,1,1,1,0,y+.9*u,0);ring(.4,.05,y-.07*u);break;
 case'crown':cyl(.5,.52,.22,y);for(var j=0;j<5;j++)a(H,new T.ConeGeometry(.1*u,.32*u,12),m2,Math.cos(j*1.2566)*.46*u,y+.26*u,Math.sin(j*1.2566)*.46*u);break;
 case'wizard':cyl(.85,.88,.05,y-.06*u);a(H,new T.ConeGeometry(.5*u,1.3*u,32),m,0,y+.6*u,0).rotation.z=.12;ring(.5,.05,y,m2);break;
 case'chef':cyl(.5,.46,.38,y+.1*u);e(H,m,.62*u,1,.7,1,0,y+.45*u,0);break;
 case'cowboy':cyl(.9,.9,.05,y-.06*u);cyl(.42,.48,.45,y+.17*u);ring(.46,.05,y);break;
 case'cat':ring(.66,.05,y-.15*u);[-1,1].forEach(function(s){a(H,new T.ConeGeometry(.2*u,.4*u,16),m,s*.42*u,y+.18*u,0).rotation.z=-s*.25;e(H,m2,.09*u,1,1.4,.4,s*.42*u,y+.14*u,.09*u)});break;
 case'bunny':ring(.6,.04,y-.1*u);[-1,1].forEach(function(s){e(H,m,.17*u,1,2.8,.7,s*.26*u,y+.55*u,0).rotation.z=-s*.12;e(H,m2,.09*u,1,2.4,.4,s*.26*u,y+.55*u,.08*u)});break;
 case'flower':for(var q=0;q<8;q++)e(H,q%2?m:m2,.13*u,1,1,1,Math.cos(q*.785)*.55*u,y-.1*u,Math.sin(q*.785)*.55*u);break;
 case'santa':a(H,new T.ConeGeometry(.5*u,.9*u,32),m,0,y+.35*u,-.05*u).rotation.x=-.25;ring(.5,.1,y-.08*u);e(H,m2,.13*u,1,1,1,0,y+.82*u,-.3*u);break}};
C.glasses=function(i,X){var o=get(i);if(!o)return;var T=X.THREE,u=X.u,H=X.head,m=X.M(o.c,{plain:1,r:.3}),gy=.62*u,gz=.97*u*X.hs,sh=o.shape,ad=X.add;
 var ring=function(geo,x,sx,sy,rz){var q=ad(H,geo,m,x,gy,gz,[sx||1,sy||1,1]);if(rz)q.rotation.z=rz};
 [-1,1].forEach(function(s){var x=s*.42*u*X.hs;
  if(sh=='round')ring(new T.TorusGeometry(.27*u,.035*u,10,32),x);else if(sh=='oval')ring(new T.TorusGeometry(.27*u,.033*u,10,32),x,1.25,.88);
  else if(sh=='square')ring(new T.TorusGeometry(.25*u,.035*u,8,4),x,1,1,Math.PI/4);else if(sh=='hex')ring(new T.TorusGeometry(.27*u,.035*u,8,6),x);
  else if(sh=='oversized')ring(new T.TorusGeometry(.38*u,.04*u,10,36),x);
  else if(sh=='cat'){ring(new T.TorusGeometry(.26*u,.035*u,10,32),x,1.15,.8,-s*.22);ad(H,new T.ConeGeometry(.07*u,.2*u,8),m,x+s*.3*u,gy+.16*u,gz).rotation.z=-s*.9}
  else if(sh=='aviator'){ring(new T.TorusGeometry(.28*u,.03*u,10,32),x,1.1,1.05);ad(H,new T.BoxGeometry(.5*u,.03*u,.03*u),m,x,gy+.2*u,gz)}
  else if(sh=='sun'){ad(H,new T.CylinderGeometry(.28*u,.28*u,.04*u,28),X.M('#111111',{plain:1,noCol:1,r:.2}),x,gy,gz).rotation.x=Math.PI/2;ring(new T.TorusGeometry(.28*u,.03*u,10,32),x)}
  else{var hh=sh=='heart',p=hh?heart(.3*u):star(.34*u,.17*u);p.holes.push(new T.Path((hh?heart(.2*u):star(.23*u,.11*u)).getPoints()));ad(H,new T.ExtrudeGeometry(p,{depth:.05*u,bevelEnabled:false}),m,x,gy+(hh?.02*u:0),gz-.025*u)}});
 ad(H,new T.BoxGeometry(.3*u,.04*u,.04*u),m,0,gy+.04*u,gz)};
C.acc=function(i,X){var o=get(i);if(!o||o.kind==='hat')return;var T=X.THREE,u=X.u,m=pm(X,o),e=X.ell,a=X.add,S=X.spine,H=X.head,Sy=X.Sy,px=X.px,pz=X.pz;
 switch(o.kind){
 case'bow':var z=o.sz||1;[-1,1].forEach(function(s){e(H,m,.24*u*z,1.3,.8,.5,s*.26*u*z,-.3*u,.5*u,20).rotation.z=s*.35});e(H,m,.11*u*z,1,1,.8,0,-.3*u,.53*u,16);break;
 case'scarf':X.torusRing(S,.72*u,.17*u,m,0,.88*Sy/1.08,0,1);a(S,new T.BoxGeometry(.3*u,.9*u,.12*u),m,.35*u,(.88-.45/1.08)*Sy/1.08,.82*u*pz);break;
 case'shoes':[-1,1].forEach(function(s){e(X.lg[s],m,.46*u,1.1,.78,1.55,0,-.03*u,.4*u,24);if(o.boot)a(X.lg[s],new T.CylinderGeometry(.34*u,.38*u,.6*u,16),m,0,.3*u,.1*u)});break;
 case'bag':if(o.bp){a(S,new T.BoxGeometry(.9*u,1.1*u,.45*u),m,0,-.05*X.By,-X.Bz*.98);[-1,1].forEach(function(s){a(S,new T.BoxGeometry(.12*u,.9*u,.1*u),m,s*.32*u*px,.1*X.By,X.Bz*.8).rotation.x=-.25})}
  else{var pt=function(xn,yn){return[xn*X.Bx,yn*X.By,X.Bz*Math.sqrt(Math.max(0,1-xn*xn-yn*yn))+.03*u]};for(var n=0;n<10;n++){var p=pt(-.55+1.4*n/10,.62-1.12*n/10),q=pt(-.55+1.4*(n+1)/10,.62-1.12*(n+1)/10),b=a(S,new T.BoxGeometry(.09*u,1.3,.07*u),m,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);b.rotation.z=-Math.atan2(q[0]-p[0],q[1]-p[1])}a(S,new T.BoxGeometry(.3*u,.55*u,.5*u),m,.86*X.Bx+.15*u,-.52*X.By,0)}break;
 case'necklace':var yb=.8*Sy/1.08;for(var k=0;k<11;k++){var ang=-1.2+k*.24;e(S,m,(o.pend?.035:.065)*u,1,1,1,Math.sin(ang)*.76*u*px,yb-Math.cos(ang)*.14*u,Math.cos(ang)*.78*u*pz,12)}
  if(o.pend)a(S,new T.ExtrudeGeometry(heart(.1*u),{depth:.04*u,bevelEnabled:false}),m,0,yb-.26*u,.8*u*pz);break;
 case'badge':var bx=-.4*u*px,by=.3*u*X.py,bz=.88*X.Bz+.03*u;if(o.star)a(S,new T.ExtrudeGeometry(star(.2*u,.1*u),{depth:.05*u,bevelEnabled:false}),m,bx,by,bz);else a(S,new T.CylinderGeometry(.14*u,.14*u,.05*u,20),m,bx,by,bz).rotation.x=Math.PI/2;break;
 case'hair':var hx=.62*u,hy=1.02*u,hz=.46*u;if(o.rib){[-1,1].forEach(function(s){e(H,m,.16*u,1.3,.8,.5,hx+s*.16*u,hy,hz,16).rotation.z=s*.35});e(H,m,.07*u,1,1,.8,hx,hy,hz,12)}
  else{for(var f=0;f<6;f++)e(H,m,.09*u,1,1,.6,hx+Math.cos(f*1.047)*.13*u,hy+Math.sin(f*1.047)*.13*u,hz,12);e(H,X.M('#ffd23f',{plain:1,noCol:1,r:.6}),.06*u,1,1,.7,hx,hy,hz+.02*u,10)}break}};
C.extra=function(x,X){if(!x)return;var T=X.THREE,u=X.u,m=X.M(X.CS.c2||'#e8554e',{plain:1,r:.85}),S=X.spine;
 if(x=='cape')X.add(S,new T.BoxGeometry(X.Bx*1.7,X.By*1.9,.12*u),m,0,-.2*X.By,-X.Bz*1.08).rotation.x=.08;
 if(x=='apron')X.ell(S,X.M('#ffffff',{plain:1,r:.9}),u,.8*X.px,.75*X.py,.2,0,-.45*X.By,.9*X.Bz,28);
 if(x=='tie')X.add(S,new T.ConeGeometry(.14*u,.7*u,4),m,0,.35*X.By,X.Bz*.98).rotation.x=Math.PI;
 if(x=='belt')X.torusRing(S,X.Sx*.97,.16*u,m,0,-.3*X.Sy,0,X.Sz/X.Sx)};
g.CAT=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
