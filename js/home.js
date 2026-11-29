/* Start page */
function startCta(){if(!user)go('auth');else if(user.admin)go('admin');else newDesign()}
if(user&&$('hl'))$('hl').style.display='none';
/* 3D teddy, speech bubbles and hearts (from the start page design) */
(function(){
var $ = function(id){ return document.getElementById(id); };
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Speech bubbles
var msgs = ["Hey! Nice to meet you!","I can’t wait to be designed!","Let’s create something adorable!","I already have a personality. What’s yours?"], mi = 0, bub = $('bub');
setInterval(function(){ bub.classList.add('out'); setTimeout(function(){ mi = (mi+1)%msgs.length; bub.textContent = msgs[mi]; bub.classList.remove('out'); }, 350); }, 5200);

// Hearts and sparkles
function burst(x, y, chars, n){
  if (reduce) n = 3;
  for (var i=0;i<n;i++){
    var s = document.createElement('span'); s.className = 'pop';
    s.textContent = chars[i % chars.length];
    s.style.left = x+'px'; s.style.top = y+'px';
    s.style.setProperty('--dx', (Math.random()*160-80)+'px'); s.style.setProperty('--dy', (-40-Math.random()*120)+'px');
    document.body.appendChild(s); setTimeout(function(el){ el.remove(); }.bind(null, s), 1000);
  }
}
var hrt = $('hrt');
hrt.addEventListener('click', function(){ var r = hrt.getBoundingClientRect(); burst(r.left+20, r.top+20, ['♥','♥','✦'], 9); if (window.__plush) window.__plush.cheer(); });

// Lazy-load three.js only when the stage is near the viewport
function boot(){
  var s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = function(){ try { start(); } catch(e){ console.error(e); fail(); } };
  s.onerror = fail;
  document.head.appendChild(s);
}
function fail(){ $('load').style.opacity = 0; $('fb').classList.add('on'); }
if ('IntersectionObserver' in window){
  var io = new IntersectionObserver(function(en){ if (en[0].isIntersecting){ io.disconnect(); boot(); } }, {rootMargin:'200px'});
  io.observe($('stage'));
} else boot();

function start(){
  var canvas = $('gl'), stage = $('stage');
  var renderer;
  try { renderer = new THREE.WebGLRenderer({canvas:canvas, antialias:true, alpha:true, powerPreference:'low-power'}); } catch(e){ return fail(); }
  var small = matchMedia('(max-width:820px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  var scene = new THREE.Scene();
  var cam = new THREE.PerspectiveCamera(32, 1, .1, 50);

  // Lighting: soft studio
  scene.add(new THREE.HemisphereLight(0xfff0e6, 0xf3c9d6, .85));
  var key = new THREE.DirectionalLight(0xffeedd, 1.1); key.position.set(3,5,5); scene.add(key);
  var rim = new THREE.PointLight(0xffa8c0, 1.0, 20); rim.position.set(-4,2,-3); scene.add(rim);
  var fill = new THREE.PointLight(0xd8c8ff, .5, 20); fill.position.set(4,0,3); scene.add(fill);

  // Fibre texture
  function fur(base, light, dark){
    var c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d');
    x.fillStyle = base; x.fillRect(0,0,512,512); x.lineCap = 'round';
    for (var i=0;i<9000;i++){
      var px = Math.random()*512, py = Math.random()*512, a = Math.random()*6.28, l = 3+Math.random()*7;
      x.strokeStyle = Math.random()<.5 ? light : dark; x.globalAlpha = .12+Math.random()*.2; x.lineWidth = .8+Math.random()*1.2;
      x.beginPath(); x.moveTo(px,py); x.lineTo(px+Math.cos(a)*l, py+Math.sin(a)*l); x.stroke();
    }
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3,3); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function fm(base, l, d, rep){ var t = fur(base,l,d); if (rep) t.repeat.set(rep,rep); return new THREE.MeshStandardMaterial({map:t, bumpMap:t, bumpScale:1.4, roughness:1, metalness:0}); }
  var cream = fm('#f3e0c6','#fff6e6','#d8bf9d'), pink = fm('#f6b9c6','#ffd9e0','#d98ca0',2), muzzle = fm('#fff1dc','#ffffff','#e6d2b4',2);
  var thread = new THREE.MeshStandardMaterial({color:0xe0667f, roughness:.9});
  var dark = new THREE.MeshStandardMaterial({color:0x2e1a26, roughness:.45});
  var blush = new THREE.MeshStandardMaterial({color:0xff9fb3, roughness:1, transparent:true, opacity:.75});

  function ell(mat, r, sx, sy, sz, x, y, z, seg){
    var m = new THREE.Mesh(new THREE.SphereGeometry(r, seg||40, seg||40), mat); m.scale.set(sx,sy,sz); m.position.set(x||0,y||0,z||0);
    // handmade lumpiness
    var p = m.geometry.attributes.position, v = new THREE.Vector3();
    for (var i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); var n = 1 + .022*Math.sin(v.x*7.1+v.y*3.3)*Math.cos(v.z*6.2+v.x*2.1); p.setXYZ(i, v.x*n, v.y*n, v.z*n); }
    m.geometry.computeVertexNormals(); return m;
  }
  function dashes(rx, ry, n, z){
    var g = new THREE.Group(), geo = new THREE.BoxGeometry(.075,.022,.022);
    for (var i=0;i<n;i++){ var a = i/n*6.283, d = new THREE.Mesh(geo, thread); d.position.set(Math.cos(a)*rx, Math.sin(a)*ry, z);
      d.rotation.z = a + 1.5708 + (Math.random()-.5)*.1; g.add(d); } return g;
  }

  var root = new THREE.Group(), spin = new THREE.Group(); root.add(spin); scene.add(root);
  var body = ell(cream,1,1.05,1.08,.95,0,0,0); spin.add(body);
  var belly = ell(muzzle,.7,.9,1,.3,0,-.08,.82,32); spin.add(belly);
  var bs = dashes(.66,.74,28,.0); bs.position.set(0,-.08,1.0); bs.scale.set(1,1,1); spin.add(bs);
  // legs
  [-1,1].forEach(function(s){
    spin.add(ell(cream,.44,1,.95,1.15, s*.62,-1.0,.3));
    var pad = ell(pink,.26,1,1.1,.3, s*.64,-1.0,.78,24); pad.rotation.x = -.15; spin.add(pad);
  });
  // head
  var head = new THREE.Group(); head.position.set(0,1.25,.05); spin.add(head);
  head.add(ell(cream,.9,1.12,.96,1.0,0,.52,0,48));
  head.add(ell(muzzle,.38,1.15,.82,.7,0,.28,.78,32));
  var nose = ell(dark,.12,1.2,.85,.7,0,.42,1.08,20); head.add(nose);
  var curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-.2,.2,1.0),new THREE.Vector3(-.09,.12,1.06),new THREE.Vector3(0,.2,1.07),new THREE.Vector3(.09,.12,1.06),new THREE.Vector3(.2,.2,1.0)]);
  head.add(new THREE.Mesh(new THREE.TubeGeometry(curve,20,.017,6), dark));
  head.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,.37,1.08),new THREE.Vector3(0,.2,1.07)]),4,.015,6), dark));
  var eyes = [];
  [-1,1].forEach(function(s){
    var e = new THREE.Group(); e.position.set(s*.42,.62,.86); e.rotation.y = s*.42;
    e.add(ell(dark,.11,1,1.25,.45,0,0,0,20));
    var hl = ell(new THREE.MeshBasicMaterial({color:0xffffff}),.03,1,1,.5,.03,.05,.07,10); e.add(hl);
    head.add(e); eyes.push(e);
    var ch = ell(blush,.15,1.3,.85,.2,s*.66,.3,.74,16); ch.rotation.y = s*.65; head.add(ch);
    var ear = new THREE.Group(); ear.position.set(s*.78,1.2,-.05);
    ear.add(ell(cream,.3,1,1,.62,0,0,0)); var inn = ell(pink,.18,1,1,.4,0,0,.14,20); ear.add(inn); ear.userData.s = s; head.add(ear); eyes.push(ear);
  });
  var earL = eyes[1], earR = eyes[3], eyeL = eyes[0], eyeR = eyes[2];
  // forehead seam
  var seam = dashes(.0,.0,0,0);
  var seamPts = []; for (var i=0;i<14;i++){ var a = -.5+ i/13*1.0; seamPts.push(i); }
  var sg = new THREE.BoxGeometry(.02,.07,.02);
  for (var j=0;j<10;j++){ var d = new THREE.Mesh(sg, thread); var a = (j/9-.5)*.5; d.position.set(Math.sin(a)*.05, 1.05+Math.cos(a*.5)*.12 - j*.015 - .02, .9 - Math.abs(a)*.1); d.position.y = .95 + j*.02; d.position.z = .92 - j*.012; d.rotation.x = -.5; head.add(d); }
  // bow
  var bow = new THREE.Group(); bow.position.set(0,.98,.35);
  [-1,1].forEach(function(s){ var w = ell(pink,.2,1.3,.8,.5, s*.24,0,0,20); w.rotation.z = s*.35; bow.add(w); });
  bow.add(ell(pink,.1,1,1,.8,0,0,.04,16)); spin.add(bow);
  // button on tummy
  var btn = new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.04,20), new THREE.MeshStandardMaterial({color:0xb99cf0,roughness:.5})); btn.rotation.x = 1.5708; btn.position.set(.3,-.35,1.08); spin.add(btn);
  // arms
  function arm(s){ var g = new THREE.Group(); g.position.set(s*1.0,.4,.15); var m = ell(cream,.3,.85,1.5,.85,s*.1,-.38,0); g.add(m);
    var pd = ell(pink,.14,1,1,.4,s*.1,-.78,.2,16); g.add(pd); spin.add(g); return g; }
  var armL = arm(-1), armR = arm(1);
  // shadow blob
  var sc = document.createElement('canvas'); sc.width = sc.height = 128; var sx = sc.getContext('2d');
  var gr = sx.createRadialGradient(64,64,4,64,64,62); gr.addColorStop(0,'rgba(120,60,80,.45)'); gr.addColorStop(1,'rgba(120,60,80,0)'); sx.fillStyle = gr; sx.fillRect(0,0,128,128);
  var shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.6), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc), transparent:true, depthWrite:false}));
  shadow.rotation.x = -1.5708; shadow.position.y = -1.62; scene.add(shadow);

  // State
  var rotY = 0, vel = 0, dragging = false, lastX = 0, lastT = 0, resetting = false;
  var look = {x:0,y:0}, hover = false, bounceT = 99, waveT = 99, nextWave = 6, blinkT = 99, nextBlink = 2.5, scroll = 0;
  var ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  function hit(e){ var r = canvas.getBoundingClientRect(); mouse.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1); ray.setFromCamera(mouse, cam); return ray.intersectObject(spin,true).length>0; }
  var moved = 0;
  canvas.addEventListener('pointerdown', function(e){ dragging = true; resetting = false; moved = 0; lastX = e.clientX; lastT = performance.now(); vel = 0; canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); });
  canvas.addEventListener('pointermove', function(e){
    if (dragging){ var dx = e.clientX-lastX, now = performance.now(); moved += Math.abs(dx); rotY += dx*.011; vel = dx*.011/Math.max(1,(now-lastT))*16; lastX = e.clientX; lastT = now; }
    else hover = hit(e);
  });
  function up(e){ if (!dragging) return; dragging = false; canvas.classList.remove('drag');
    if (moved < 5 && hit(e)){ bounceT = 0; waveT = Math.random()<.4 ? 0 : waveT; burst(e.clientX, e.clientY, ['✦','♥','✧'], 8); } }
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', function(){ dragging = false; canvas.classList.remove('drag'); });
  canvas.addEventListener('pointerleave', function(){ hover = false; });
  canvas.addEventListener('keydown', function(e){ if (e.key==='ArrowLeft') vel = -.08; if (e.key==='ArrowRight') vel = .08; if (e.key==='Enter'||e.key===' '){ bounceT = 0; e.preventDefault(); } });
  addEventListener('pointermove', function(e){ var r = stage.getBoundingClientRect(); look.x = Math.max(-1.2,Math.min(1.2,((e.clientX-r.left)/r.width-.5)*2.2)); look.y = Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height-.4)*2)); });
  addEventListener('scroll', function(){ scroll = Math.min(1, scrollY/innerHeight); }, {passive:true});
  $('rst').addEventListener('click', function(){ resetting = true; vel = 0; });
  window.__plush = { cheer: function(){ bounceT = 0; waveT = 0; } };

  function size(){
    var w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w,h,false); cam.aspect = w/h;
    var d = w/h < .85 ? 12.5 : w/h < 1.2 ? 10.5 : 9; cam.userData.d = d; cam.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();

  var clock = new THREE.Clock(), vis = true, first = true;
  new IntersectionObserver(function(en){ vis = en[0].isIntersecting; }).observe(stage);
  function ease(a,b,k){ return a+(b-a)*k; }
  function frame(){
    requestAnimationFrame(frame); if (!vis) return;
    var dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, m = reduce ? 0 : 1;
    // rotation with inertia
    if (!dragging){ rotY += vel; vel *= .94; if (Math.abs(vel)<.0004) vel = 0; }
    if (resetting){ var tgt = Math.round(rotY/6.2832)*6.2832; rotY = ease(rotY,tgt,.12); if (Math.abs(rotY-tgt)<.002){ rotY = tgt; resetting = false; } }
    spin.rotation.y = rotY + Math.sin(t*.5)*.07*m;
    // float + bounce
    bounceT += dt*2.2; var b = bounceT<1 ? Math.sin(bounceT*Math.PI)*.45*(1-bounceT*.4) : 0;
    root.position.y = Math.sin(t*1.3)*.07*m + b;
    var sq = bounceT<1 ? 1 - Math.sin(bounceT*Math.PI*2)*.04 : 1; root.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));
    shadow.scale.setScalar(1 - b*.35 - Math.sin(t*1.3)*.03*m); shadow.material.opacity = 1 - b*.5;
    spin.rotation.z = Math.sin(t*.9)*.018*m;
    // head: idle tilt, hover tilt, cursor follow
    var ht = hover ? .2 : 0, front = Math.cos(rotY); 
    head.rotation.z = ease(head.rotation.z, Math.sin(t*.8)*.05*m + ht*m, .08);
    head.rotation.y = ease(head.rotation.y, look.x*.35*m*Math.max(0,front), .06);
    head.rotation.x = ease(head.rotation.x, look.y*.15*m, .06);
    var tw = Math.sin(t*1.9)*.04*m + (hover?.1:0)*m; earL.rotation.z = .08+tw; earR.rotation.z = -.08-tw;
    // blink
    nextBlink -= dt; if (nextBlink<0){ blinkT = 0; nextBlink = 2.5+Math.random()*3; }
    blinkT += dt; var by = blinkT<.16 ? 1-Math.sin(blinkT/.16*Math.PI)*.9 : 1; eyeL.scale.y = eyeR.scale.y = by;
    // arms + wave
    nextWave -= dt; if (nextWave<0 && !reduce){ waveT = 0; nextWave = 9+Math.random()*6; }
    waveT += dt; var wv = waveT<2.2 ? Math.sin(Math.min(1,waveT/.4)*1.5708)*(waveT>1.8?(2.2-waveT)/.4:1) : 0;
    armR.rotation.z = ease(.3+Math.sin(t*1.1)*.03*m, 2.5+Math.sin(t*11)*.28*m, wv);
    armL.rotation.z = -.3-Math.sin(t*1.1+1)*.03*m - (bounceT<1?Math.sin(bounceT*Math.PI)*.5:0);
    // camera (responsive + gentle scroll parallax)
    var d = cam.userData.d; cam.position.set(look.x*.25*m, 1.2 - scroll*.5, d + scroll*1.4); cam.lookAt(0,.45,0);
    renderer.render(scene, cam);
    if (first){ first = false; $('load').style.opacity = 0; }
  }
  frame();
  canvas.addEventListener('webglcontextlost', function(e){ e.preventDefault(); fail(); });
}
})();
