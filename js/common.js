/* MYOP shared code: storage, navigation, header, validation rules */
var $=function(i){return document.getElementById(i)},$$=function(q){return Array.prototype.slice.call(document.querySelectorAll(q))};
var ROOT=document.body.dataset.root||'',T={auto:true},db;
var C0={body:'round',ears:'pointy',eye:'#5a3a1e',eyeSize:1,mouth:'smile',glasses:'none',cloth:'none',hat:'none',acc:[],fabric:'#7db4f0',fab:'minky',size:25,name:'',pers:'Cuddly',msg:''};
/* Server connection: the MYOP API (MongoDB) replaces localStorage and sessionStorage.
   Calls are synchronous on purpose so every page script below keeps working unchanged. */
function api(m,u,b){
 try{
  var x=new XMLHttpRequest();
  x.open(m,u,false);
  if(b!==undefined)x.setRequestHeader('Content-Type','application/json');
  x.send(b!==undefined?JSON.stringify(b):null);
  var d={};try{d=x.responseText?JSON.parse(x.responseText):{}}catch(e){}
  return{ok:x.status>=200&&x.status<300,status:x.status,data:d};
 }catch(e){
  return{ok:false,status:0,data:{error:'Cannot reach the MYOP server.'}};
 }
}
var SES=api('GET','/api/session'),user=SES.data.user||null,WS=SES.data.workspace||{},wsT=0;
if(user)user.admin=user.role==='admin';
if(SES.status===0||SES.status>=500){var bn=document.createElement('div');bn.textContent='Cannot reach the MYOP server. Start it (npm start in the server folder) and open http://localhost:3000';bn.style.cssText='background:#d64550;color:#fff;padding:8px 14px;text-align:center;font-weight:700';document.body.insertBefore(bn,document.body.firstChild)}
/* unfinished studio state (was sessionStorage) is kept on the user's account */
function ssGet(k){return WS[k]==null?null:WS[k]}
function ssSet(k,v){if(v==null)delete WS[k];else WS[k]=String(v);clearTimeout(wsT);wsT=setTimeout(flushWS,800)}
function flushWS(){clearTimeout(wsT);if(user)api('PUT','/api/workspace',WS)}
function readCfg(){try{return JSON.parse(ssGet('myop_cfg')||'{}')}catch(e){return{}}}
/* current plushie being edited and its id are kept between pages */
var cfg=Object.assign({},C0,readCfg()),cur=ssGet('myop_cur')?+ssGet('myop_cur'):null;
function saveCfg(){ssSet('myop_cfg',JSON.stringify(cfg))}
function setCur(id){cur=id;ssSet('myop_cur',id==null?null:String(id))}
function me(){return user?user.name:'You'}
/* saved designs live in MongoDB; db is the list loaded for this user (admins get everyone's) */
var SNAP={};function sn(d){return JSON.stringify(d)}
function load(){db=[];if(user){var r=api('GET','/api/designs');if(r.ok)db=r.data}db.forEach(function(d){d.cfg=Object.assign({},C0,d.cfg);SNAP[d.id]=sn(d)})}
function save(){db.forEach(function(d){if(SNAP[d.id]===sn(d))return;var r=d.id>1e11?api('POST','/api/designs',d):api('PUT','/api/designs/'+d.id,d);
 if(!r.ok){toast(r.data.error||'Could not save to the server');return}var old=d.id;Object.keys(d).forEach(function(k){delete d[k]});Object.assign(d,r.data);d.cfg=Object.assign({},C0,d.cfg);if(cur===old)setCur(d.id);SNAP[d.id]=sn(d)})}load();
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('show');setTimeout(function(){e.classList.remove('show')},2300)}
/* navigation between pages */
var MAP={home:'index.html',auth:'login.html',start:'customer/customization.html',studio:'customer/studio.html',validate:'customer/validate.html',dash:'customer/dashboard.html',share:'customer/share.html',admin:'admin/admin.html'};
function go(id){saveCfg();flushWS();location.href=ROOT+MAP[id]}
function newDesign(skip){cfg=Object.assign({},C0);saveCfg();setCur(null);ssSet('myop_thumb',null);ssSet('myop_drawing_upload',null);ssSet('myop_drawing_name',null);go(skip?'studio':'start')}
/* who may open which page: set by data-access on each page's body */
function guard(){var a=document.body.dataset.access,r=null;
 if(a==='customer'){if(!user)r='home';else if(user.admin)r='admin'}
 else if(a==='admin'){if(!user||!user.admin)r='home'}
 else if(a==='public'){if(user&&user.admin)r='admin'}
 else if(a==='login'){if(user)r=user.admin?'admin':'home'}
 if(r){location.replace(ROOT+MAP[r]);return false}return true}
if(!guard())document.documentElement.style.visibility='hidden';
/* menu: none before login, Home/Create/My plushies for customers, Admin only for admins */
function buildHeader(){var h=$('hdr');if(!h)return;var P=document.body.dataset.nav,adm=user&&user.admin,
 items=!user?[]:adm?[['admin','Admin']]:[['home','Home'],['start','Create'],['dash','My plushies']];
 h.innerHTML='<div class="logo" onclick="go(\''+(adm?'admin':'home')+'\')">🧸 MYOP</div>'+items.map(function(a){return'<button class="'+(P===a[0]?'on':'')+'" onclick="go(\''+a[0]+'\')">'+a[1]+'</button>'}).join('')+'<button id="lg">'+(user?'Hi, '+user.name+' · Logout':'Login')+'</button>';
 $('lg').onclick=function(){if(user){flushWS();api('POST','/api/auth/logout');user=null;go('home')}else go('auth')}}
buildHeader();
/* validation rules */
function check(c){var r=[],w=0,a=c.acc||[],cl=c.cloth||'none',f=c.fab||'minky';
 r.push(['ok','Eyes and nose are embroidered, so there are no loose plastic parts.']);
 if(/fur|shag|angora|rabbit|mohair/.test(f)){w+=2;r.push(['warn','Fur fabric is harder to cut and sew, and costs more.'])}
 if(/velvet|boucle|sherpa|cashmere/.test(f)){w+=1;r.push(['warn','Velvet needs careful sewing to avoid marks.'])}
 if(c.body==='chubby'){w+=1;r.push(['warn','Chubby body needs extra fabric and stuffing.'])}
 if(c.ears==='floppy')r.push(['warn','Floppy ears must be sewn flat and lightly stuffed.']);
 if(/^(hoodie|jacket|dress|theme)/.test(cl)){w+=2;r.push(['warn','The outfit is a separate garment with complex sewing.'])}else if(cl!=='none'){w+=1;r.push(['ok','The outfit can be made as a simple garment.'])}
 if(c.glasses&&c.glasses!=='none'){w+=1;r.push(['warn','Glasses are a small detail and need to be embroidered or made from felt.'])}
 ['shoes','bag','hat'].forEach(function(k){if(k==='hat'?(c.hat&&c.hat!=='none')||a.indexOf('hat')>-1:a.some(function(x){return x.indexOf(k)===0})){w+=1;r.push(['warn','The '+k+' is a separate small part and must be stitched securely.'])}});
 ['bow','scarf','badge','necklace','hair'].forEach(function(k){if(a.some(function(x){return x.indexOf(k)===0}))r.push(['ok','The '+k+' is a simple add-on.'])});
 if(c.size>=35){w+=1;r.push(['warn','Large size ('+c.size+' cm) needs more fabric and stuffing.'])}
 var res=w>=4?['bad','Needs changes']:w>=2?['warn','Feasible with notes']:['ok','Feasible'];return{items:r,res:res,w:w}}
function lis(c){return check(c).items.map(function(x){return'<li><b class="'+x[0]+'">'+(x[0]==='ok'?'✓':x[0]==='warn'?'!':'✕')+'</b> '+x[1]+'</li>'}).join('')}
function img(d,h){return d.thumb?'<img src="'+d.thumb+'" alt="">':'🧸'}
function fmtPrice(n){return '₹'+Math.max(0,Math.round(n)).toLocaleString('en-IN')}
function calcPrice(target,kindHint){
 var isDr=kindHint==='drawing'||(target&&target.kind==='drawing');
 var items=[],total=0,add=function(label,amt){total+=amt;items.push({label:label,amount:amt})};
 var catName=function(id,fallback){if(window.CAT&&typeof CAT.get==='function'){var o=CAT.get(id);if(o&&o.name)return o.name}return fallback||id};
 var fabPrice=function(f){if(/fur|shag|angora|rabbit|mohair/.test(f))return 180;if(/velvet|boucle|sherpa|cashmere|terry|cord/.test(f))return 100;return 0};
 if(isDr){
  var p=(target&&target.drawing&&target.drawing.params)||(target&&target.params)||target||{};
  var sz=+(p.size||25),fab=p.fab||'minky';
  add('Custom drawing plushie base (25 cm)',999);
  if(sz!==25){var sd=sz<25?Math.round((sz-25)*10):Math.round((sz-25)*20);add('Size adjustment ('+sz+' cm)',sd)}
  var fp=fabPrice(fab);if(fp)add('Fabric upgrade ('+fab+')',fp);
  if(p.back==='mirror')add('Back side: mirrored print',120);
  else if(p.back==='auto')add('Back side: soft colour match',60);
  if(p.stitch)add('Hand-sewn edge stitching',50);
  if((+p.puff||0)>1)add('Extra stuffing fullness',60);
  (p.acc||[]).forEach(function(a){var pr=a==='hat'?120:a==='bow'?70:60;add('Accessory: '+a.charAt(0).toUpperCase()+a.slice(1),pr)});
  return{kind:'drawing',items:items,total:total};
 }
 var c=(target&&target.cfg)?target.cfg:(target||C0);
 var ssz=+(c.size||25),sfab=c.fab||'minky',cl=c.cloth||'none',gl=c.glasses||'none',ht=c.hat||'none',ac=c.acc||[];
 add('Base plushie from scratch (25 cm)',499);
 if(ssz!==25){var ssd=ssz<25?Math.round((ssz-25)*10):Math.round((ssz-25)*20);add('Size adjustment ('+ssz+' cm)',ssd)}
 if(c.body==='chubby')add('Body shape (Chubby)',70);
 else if(c.body==='tall')add('Body shape (Tall)',40);
 var sfp=fabPrice(sfab);if(sfp)add('Fabric upgrade ('+catName(sfab,sfab)+')',sfp);
 if(cl&&cl!=='none'){var cp=/^theme/.test(cl)?220:/^(hoodie|jacket|dress|sweater)/.test(cl)?180:120;add('Outfit: '+catName(cl,cl),cp)}
 if(gl&&gl!=='none')add('Glasses: '+catName(gl,gl),80);
 if(ht&&ht!=='none')add('Hat: '+catName(ht,ht),/^(hat15|hat16)$/.test(ht)?150:120);
 ac.forEach(function(id){
  var p=/^shoes/.test(id)?130:/^bag/.test(id)?140:/^hat/.test(id)?120:/^(scarf|necklace)/.test(id)?90:/^(bow|hair)/.test(id)?70:60;
  add('Accessory: '+catName(id,id),p);
 });
 return{kind:'scratch',items:items,total:total};
}
function showReceipt(target,kindHint,title){
 var pr=calcPrice(target,kindHint),nm=title||(target&&target.name)||cfg.name||'My plushie';
 var bg=document.createElement('div');bg.className='rcp-bg';bg.setAttribute('role','dialog');bg.setAttribute('aria-modal','true');
 bg.innerHTML='<div class="rcp"><h3>Price receipt</h3><p class="sub">'+String(nm).replace(/[<>&"]/g,function(c){return{'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]})+' · '+(pr.kind==='drawing'?'Uploaded drawing':'Built from scratch')+'</p><ul>'+
  pr.items.map(function(x){var sign=x.amount<0?'-'+fmtPrice(-x.amount):(x===pr.items[0]?fmtPrice(x.amount):'+'+fmtPrice(x.amount));return'<li><span>'+String(x.label).replace(/[<>&"]/g,function(c){return{'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]})+'</span><b>'+sign+'</b></li>'}).join('')+
  '</ul><div class="tot"><span>Estimated total</span><b>'+fmtPrice(pr.total)+'</b></div><p class="sub" style="margin:6px 0 14px;font-size:12px">* Approximate estimate. Final price is confirmed after design review.</p><button class="btn p" style="width:100%" id="rcp-x">Close</button></div>';
 bg.onclick=function(e){if(e.target===bg||e.target.id==='rcp-x')bg.remove()};
 document.body.appendChild(bg);
}
function persist(s){var d=db.filter(function(x){return x.id===cur})[0];if(!d){d={id:Date.now(),owner:me(),note:''};db.unshift(d)}
 cfg.name=cfg.name||'My plushie';d.name=cfg.name;d.cfg=Object.assign({},cfg);d.estimated_price=calcPrice(d).total;d.status=s||d.status||'Draft';if(T.r)d.thumb=snap(320);else if(ssGet('myop_thumb'))d.thumb=ssGet('myop_thumb');setCur(d.id);save();return d}
