/* Studio "Drawing mode": a drawing becomes an inflated plush 3D model that is customised separately from the from-scratch plushie.
   It adds its own 3D view next to the existing one and never edits studio.js. */
(function () {
   var Q = function (s) { return document.querySelector(s) }, ST = Q('#studio');
   if (!ST || typeof THREE === 'undefined' || !THREE.OrbitControls) return;
   var VP = Q('#vp'), P0 = { size: 25, puff: .9, back: 'auto', fab: 'minky', tint: '#ffffff', stitch: 1, acc: [], bg: 40, name: '' }, P = Object.assign({}, P0, { acc: [] }),
      SRC = null, IMG = null, rec = null, on = false, vm = 'real', hist = [], fut = [], R, SC, CAM, CT, grp, GR = [], mats = [], info = null, tex = null, texB = null, tsoft = null, bump = null, AI = { status: 'none' }, GLBSRC = null, pt = 0, dimsOld = '', checkOld = '', prevCur = null, t0 = 0,
      FAB = { minky: [.95, .7], velvet: [.55, .25], fur: [1, 1.5] }, TINT = ['#ffffff', '#ffb4c4', '#ffcfb0', '#c9b8ff', '#bfe8d4'], ACC = ['bow', 'hat', 'badge'];
   /* ---- interface ---- */
   var sw = document.createElement('label'); sw.className = 'dsw'; sw.title = 'Switch between the from-scratch plushie and a plushie made from your drawing';
   sw.innerHTML = '<span>Scratch</span><input type="checkbox" id="dtg"><i></i><span>Drawing</span>'; Q('#studio .top').insertBefore(sw, Q('#exit'));
   var box = document.createElement('div'); box.id = 'dwv'; VP.appendChild(box);
   var msg = document.createElement('div'); msg.id = 'dmsg'; msg.textContent = 'Upload a drawing to see it as a plushie'; box.appendChild(msg);
   var pn = document.createElement('div'); pn.id = 'dpnl'; Q('#studio .pnl:not(.l)').appendChild(pn);
   var tr = document.createElement('div'); tr.id = 'dtree'; tr.innerHTML = '<h4>HIERARCHY</h4>Drawing plushie<br>&nbsp;&nbsp;Front (your drawing)<br>&nbsp;&nbsp;Back (mirrored)<br>&nbsp;&nbsp;Edge stitching<br>&nbsp;&nbsp;Accessories'; Q('#tree').parentNode.appendChild(tr);
   function row(l, k, a, b, s) { return '<label>' + l + ' <b>' + P[k] + '</b></label><input type="range" data-k="' + k + '" min="' + a + '" max="' + b + '" step="' + s + '" value="' + P[k] + '">' }
   function panel() {
      pn.innerHTML = '<h4>DRAWING PLUSHIE</h4><input id="dnm" placeholder="Name your plushie" maxlength="40" value="' + escH(P.name) + '">' +
         '<button class="opt" id="dup" style="width:100%;margin:8px 0">' + (SRC ? 'Replace drawing' : 'Upload drawing') + '</button><input type="file" id="dfi" accept="image/*" hidden><div id="aibox"></div>' +
         row('Background removal', 'bg', 10, 120, 5) + row('Size (cm)', 'size', 15, 45, 1) + row('Roundness (thickness)', 'puff', .4, 1.2, .05) + '<label>Back side</label><div class="chips">' + [['auto', 'Soft colours'], ['mirror', 'Mirror'], ['plain', 'Plain']].map(function (b) { return '<button class="chip' + (P.back == b[0] ? ' on' : '') + '" data-b="' + b[0] + '">' + b[1] + '</button>' }).join('') + '</div>' +
         '<label>Fabric</label><div class="chips">' + ['minky', 'velvet', 'fur'].map(function (f) { return '<button class="chip' + (P.fab == f ? ' on' : '') + '" data-f="' + f + '">' + f + '</button>' }).join('') + '</div>' +
         '<label>Colour tint</label><div class="sw">' + TINT.map(function (c) { return '<i style="background:' + c + '" class="' + (P.tint == c ? 'on' : '') + '" data-t="' + c + '"></i>' }).join('') + '</div>' +
         '<label><input type="checkbox" id="dst"' + (P.stitch ? ' checked' : '') + '> Edge stitching</label><label>Accessories</label><div class="chips">' + ACC.map(function (a) { return '<button class="chip' + (P.acc.indexOf(a) > -1 ? ' on' : '') + '" data-a="' + a + '">' + a + '</button>' }).join('') + '</div>' +
         '<div class="dest"><div><small>Estimated price</small><b>' + fmtPrice(calcPrice(P, 'drawing').total) + '</b></div><button type="button" class="chip" id="drcp">View receipt</button></div>' +
         (rec && SRC ? statusBox(rec) : '') + '<p><button class="opt" id="dsave">Save draft</button> <button class="opt sel" id="dsub">Submit for verification</button></p>'; aiUI(); if (on && Q('#priceBtn')) Q('#priceBtn').textContent = 'Est. ' + fmtPrice(calcPrice(P, 'drawing').total)
   }
   function push() { hist.push(JSON.stringify(P)); fut = [] }
   function restore(s) { P = JSON.parse(s); panel(); rebuild(true) }
   /* ---- picture -> mask -> distance field ---- */
   function toCanvas(im) { var k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(8, Math.round(im.width * k)); c.height = Math.max(8, Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c }
   function hasAlpha(c) { var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (var i = 3; i < d.length; i += 4)if (d[i] < 250) return true; return false }
   function mkMask() {
      var k = Math.min(1, 224 / Math.max(IMG.width, IMG.height)), W = Math.max(8, Math.round(IMG.width * k)), H = Math.max(8, Math.round(IMG.height * k)), c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.drawImage(IMG, 0, 0, W, H);
      var d = x.getImageData(0, 0, W, H).data, n = W * H, bg = [0, 0, 0], i, j;
      [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]].forEach(function (p) { var q = (p[1] * W + p[0]) * 4; bg[0] += d[q] / 4; bg[1] += d[q + 1] / 4; bg[2] += d[q + 2] / 4 });
      var cand = new Uint8Array(n), seen = new Uint8Array(n), st = [];
      for (i = 0; i < n; i++) { var q = i * 4; cand[i] = d[q + 3] < 128 || Math.abs(d[q] - bg[0]) + Math.abs(d[q + 1] - bg[1]) + Math.abs(d[q + 2] - bg[2]) < P.bg * 2 ? 1 : 0 }
      function pushc(a) { if (cand[a] && !seen[a]) { seen[a] = 1; st.push(a) } }
      for (i = 0; i < W; i++) { pushc(i); pushc((H - 1) * W + i) } for (j = 0; j < H; j++) { pushc(j * W); pushc(j * W + W - 1) }
      while (st.length) { var a = st.pop(), ax = a % W; if (ax > 0) pushc(a - 1); if (ax < W - 1) pushc(a + 1); if (a >= W) pushc(a - W); if (a < n - W) pushc(a + W) }
      var m = new Uint8Array(n), dist = new Float32Array(n), area = 0, minx = W, maxx = 0, miny = H, maxy = 0, cols = {};
      for (i = 0; i < n; i++)m[i] = seen[i] ? 0 : 1; m = cleanMask(m, W, H);
      for (i = 0; i < n; i++) { dist[i] = m[i] ? 1e6 : 0; if (m[i]) { area++; var x1 = i % W, y1 = (i / W) | 0; if (x1 < minx) minx = x1; if (x1 > maxx) maxx = x1; if (y1 < miny) miny = y1; if (y1 > maxy) maxy = y1; cols[(d[i * 4] >> 4) + ',' + (d[i * 4 + 1] >> 4) + ',' + (d[i * 4 + 2] >> 4)] = 1 } }
      if (area < 10) return null;
      for (j = 0; j < H; j++)for (i = 0; i < W; i++) { var a2 = j * W + i; if (!m[a2]) continue; var v = dist[a2]; if (i > 0) v = Math.min(v, dist[a2 - 1] + 1); if (j > 0) { v = Math.min(v, dist[a2 - W] + 1); if (i > 0) v = Math.min(v, dist[a2 - W - 1] + 1.4); if (i < W - 1) v = Math.min(v, dist[a2 - W + 1] + 1.4) } dist[a2] = v }
      for (j = H - 1; j >= 0; j--)for (i = W - 1; i >= 0; i--) { var a3 = j * W + i; if (!m[a3]) continue; var v2 = dist[a3]; if (i < W - 1) v2 = Math.min(v2, dist[a3 + 1] + 1); if (j < H - 1) { v2 = Math.min(v2, dist[a3 + W] + 1); if (i < W - 1) v2 = Math.min(v2, dist[a3 + W + 1] + 1.4); if (i > 0) v2 = Math.min(v2, dist[a3 + W - 1] + 1.4) } dist[a3] = v2 }
      for (var it = 0; it < 2; it++) { var t = new Float32Array(dist); for (j = 1; j < H - 1; j++)for (i = 1; i < W - 1; i++) { var a4 = j * W + i; if (!m[a4]) continue; var s = 0; for (var yy = -1; yy < 2; yy++)for (var xx = -1; xx < 2; xx++)s += dist[a4 + yy * W + xx]; t[a4] = Math.max(.3, s / 9) } dist = t }
      var maxd = 0, thin = 0, ar = 0, ag = 0, ab = 0; for (i = 0; i < n; i++) { if (dist[i] > maxd) maxd = dist[i]; if (m[i]) { if (dist[i] <= 2.2) thin++; ar += d[i * 4]; ag += d[i * 4 + 1]; ab += d[i * 4 + 2] } }
      /* local radius: every cell gets the radius of the largest circle that fits through it, so each part (body, arms, ears) is a rounded tube or ball instead of a flat sheet */
      var R = new Float32Array(dist), dy, dx; for (j = 1; j < H - 1; j++)for (i = 1; i < W - 1; i++) {
         var p0 = j * W + i, dv = dist[p0]; if (!m[p0] || dv < 1) continue; var pk = true; for (dy = -1; dy < 2 && pk; dy++)for (dx = -1; dx < 2; dx++)if (dist[p0 + dy * W + dx] > dv) { pk = false; break }
         if (!pk) continue; var rr = Math.ceil(dv); for (dy = -rr; dy <= rr; dy++)for (dx = -rr; dx <= rr; dx++) { var yy = j + dy, xx = i + dx; if (yy < 0 || xx < 0 || yy >= H || xx >= W || dx * dx + dy * dy > dv * dv) continue; var q0 = yy * W + xx; if (m[q0] && R[q0] < dv) R[q0] = dv }
      }
      for (it = 0; it < 3; it++) { var t2 = new Float32Array(R); for (j = 1; j < H - 1; j++)for (i = 1; i < W - 1; i++) { var a5 = j * W + i; if (!m[a5]) continue; var s2 = 0; for (var y2 = -1; y2 < 2; y2++)for (var x2 = -1; x2 < 2; x2++)s2 += R[a5 + y2 * W + x2]; t2[a5] = Math.max(dist[a5], s2 / 9) } R = t2 }
      return { W: W, H: H, m: m, d: dist, R: R, avg: 'rgb(' + Math.round(ar / area) + ',' + Math.round(ag / area) + ',' + Math.round(ab / area) + ')', minx: minx, maxx: maxx, miny: miny, maxy: maxy, maxd: maxd, an: { cover: area / n, colours: Object.keys(cols).length, thin: thin / area } }
   }
   /* ---- clean silhouette, edge colour bleeding, soft colour field ---- */
   function cleanMask(m, W, H) {
      var n = W * H, f = new Float32Array(n), i, j, it; for (i = 0; i < n; i++)f[i] = m[i];
      for (it = 0; it < 2; it++) { var t = new Float32Array(n); for (j = 1; j < H - 1; j++)for (i = 1; i < W - 1; i++) { var a = j * W + i, s = 0; for (var y = -1; y < 2; y++)for (var x = -1; x < 2; x++)s += f[a + y * W + x]; t[a] = s / 9 } f = t }
      var o = new Uint8Array(n); for (i = 0; i < n; i++)o[i] = f[i] > .5 ? 1 : 0;
      var lab = new Int32Array(n), areas = [0], st = [], c = 0; for (i = 0; i < n; i++) {
         if (!o[i] || lab[i]) continue; c++; lab[i] = c; st.push(i); var ar = 0; while (st.length) {
            var p = st.pop(); ar++; var px = p % W, q;
            if (px > 0 && o[q = p - 1] && !lab[q]) { lab[q] = c; st.push(q) } if (px < W - 1 && o[q = p + 1] && !lab[q]) { lab[q] = c; st.push(q) } if (p >= W && o[q = p - W] && !lab[q]) { lab[q] = c; st.push(q) } if (p < n - W && o[q = p + W] && !lab[q]) { lab[q] = c; st.push(q) }
         } areas[c] = ar
      }
      var mx = 0; for (i = 1; i < areas.length; i++)if (areas[i] > mx) mx = areas[i]; for (i = 0; i < n; i++)if (o[i] && areas[lab[i]] < mx * .02) o[i] = 0;
      var e = new Uint8Array(o); for (j = 1; j < H - 1; j++)for (i = 1; i < W - 1; i++) { var b = j * W + i; if (o[b] && !(o[b - 1] && o[b + 1] && o[b - W] && o[b + W])) e[b] = 0 }
      return e
   }
   function copyC(c) { var k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); return k }
   function bleed(c) {
      var x = c.getContext('2d'), W = c.width, H = c.height, im = x.getImageData(0, 0, W, H), D = im.data, V = new Uint8Array(W * H), gw = info.W, gh = info.H, i, j, p;
      for (j = 0; j < H; j++)for (i = 0; i < W; i++)V[j * W + i] = info.m[((j * gh / H) | 0) * gw + ((i * gw / W) | 0)];
      for (var it = 0; it < 12; it++) {
         var N = new Uint8Array(V), ch = 0; for (j = 0; j < H; j++)for (i = 0; i < W; i++) {
            p = j * W + i; if (V[p]) continue; var r = 0, g = 0, b = 0, k = 0, q;
            if (i > 0 && V[q = p - 1]) { r += D[q * 4]; g += D[q * 4 + 1]; b += D[q * 4 + 2]; k++ } if (i < W - 1 && V[q = p + 1]) { r += D[q * 4]; g += D[q * 4 + 1]; b += D[q * 4 + 2]; k++ } if (j > 0 && V[q = p - W]) { r += D[q * 4]; g += D[q * 4 + 1]; b += D[q * 4 + 2]; k++ } if (j < H - 1 && V[q = p + W]) { r += D[q * 4]; g += D[q * 4 + 1]; b += D[q * 4 + 2]; k++ }
            if (k) { D[p * 4] = r / k; D[p * 4 + 1] = g / k; D[p * 4 + 2] = b / k; D[p * 4 + 3] = 255; N[p] = 1; ch = 1 }
         } V = N; if (!ch) break
      }
      x.putImageData(im, 0, 0); return c
   }
   function softOf(c) { var s = c, w = c.width; while (w > 16) { w = w >> 1; var t = document.createElement('canvas'); t.width = t.height = w; t.getContext('2d').drawImage(s, 0, 0, w, w); s = t } var o = document.createElement('canvas'); o.width = o.height = 256; var x = o.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(s, 0, 0, 256, 256); return o }
   function plainC() { var k = document.createElement('canvas'); k.width = k.height = 8; var x = k.getContext('2d'); x.fillStyle = info.avg; x.fillRect(0, 0, 8, 8); return k }
   function mkTex(c) { var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t }
   function fibre() {
      var c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512); x.lineCap = 'round';
      for (var i = 0; i < 14000; i++) { var px = Math.random() * 512, py = Math.random() * 512, a = Math.random() * 6.28, l = 3 + Math.random() * 7, v = 90 + Math.random() * 80 | 0; x.strokeStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.lineWidth = .8 + Math.random(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke() }
      var t = new THREE.CanvasTexture(c); return t
   }
   /* blends the sharp drawing (facing the camera) into soft colours towards the sides, so nothing is stretched, and sews a seam where front and back meet */
   function patch(m, soft) {
      m.onBeforeCompile = function (sh) {
         sh.uniforms.tSoft = { value: soft }; sh.uniforms.uStitch = { value: P.stitch ? 1 : 0 };
         sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float sd;varying float vOZ;varying float vSd;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOZ=normal.z;vSd=sd;');
         sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tSoft;uniform float uStitch;varying float vOZ;varying float vSd;').replace('#include <map_fragment>', '#ifdef USE_MAP\nvec4 dc=mapTexelToLinear(texture2D(map,vUv));vec4 sc=mapTexelToLinear(texture2D(tSoft,vUv));float wf=smoothstep(.35,.8,abs(vOZ));vec3 col=mix(sc.rgb,dc.rgb,wf);float band=smoothstep(.3,1.0,vSd)*(1.-smoothstep(1.4,2.2,vSd));float dash=step(.5,fract((vUv.x+vUv.y)*70.));col=mix(col,vec3(1.,.93,.85),band*dash*uStitch*.9);diffuseColor*=vec4(col,1.0);\n#endif')
      };
      m.customProgramCacheKey = function () { return 'myopdraw' + (P.stitch ? 1 : 0) }
   }
   /* ---- 3D relief ---- */
   function init3() {
      if (R) return; try { R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }) } catch (e) { msg.textContent = 'WebGL is not available on this device.'; return }
      R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.outputEncoding = THREE.sRGBEncoding; box.appendChild(R.domElement);
      SC = new THREE.Scene(); SC.fog = new THREE.Fog(0x25272c, 90, 200); CAM = new THREE.PerspectiveCamera(40, 1, .1, 400);
      CT = new THREE.OrbitControls(CAM, R.domElement); CT.enableDamping = true; CT.minDistance = 15; CT.maxDistance = 150; CT.maxPolarAngle = 1.52;
      SC.add(new THREE.HemisphereLight(0xffffff, 0x555566, .75)); var L = new THREE.DirectionalLight(0xfff4e6, 1.1); L.position.set(25, 50, 35); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, far: 160 }); SC.add(L);
      var fl = new THREE.DirectionalLight(0xaaccff, .35); fl.position.set(-30, 15, -20); SC.add(fl);
      var g = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: .4 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
      var g1 = new THREE.GridHelper(200, 100, 0x6a7080, 0x3c404a), g2 = new THREE.GridHelper(200, 20, 0x9aa0b0, 0x9aa0b0); g2.material.transparent = true; g2.material.opacity = .35; g1.position.y = g2.position.y = .01;
      var ax = new THREE.AxesHelper(30); ax.position.set(-45, .05, -45); GR = [g, g1, g2, ax]; GR.forEach(function (o) { SC.add(o) }); grp = new THREE.Group(); SC.add(grp);
      new ResizeObserver(resz).observe(VP); view('f');
      (function loop() { requestAnimationFrame(loop); if (on) { CT.update(); if (grp && !matchMedia('(prefers-reduced-motion:reduce)').matches) grp.rotation.y = Math.sin(performance.now() / 2500) * .05; R.render(SC, CAM) } })()
   }
   function resz() { if (R && VP.clientWidth) { R.setSize(VP.clientWidth, VP.clientHeight); CAM.aspect = VP.clientWidth / Math.max(1, VP.clientHeight); CAM.updateProjectionMatrix() } }
   function view(v) { if (!CAM) return; var d = Math.max(P.size * 2.3, 40), y = P.size * .6, p = { f: [0, y, d], s: [d, y, 0], b: [0, y, -d], r: [0, y, d] }[v] || [0, y, d]; CAM.position.set(p[0], p[1], p[2]); CT.target.set(0, P.size / 2, 0); CT.update() }
   /* ---- AI image-to-3D (server side / external API). ---- */
   function jf(u, o) {
      if (window.__mockApi) return Promise.resolve({ ok: false, data: { error: 'AI 3D needs a backend server; this preview has none.' } });
      o = Object.assign({ credentials: 'include', headers: { 'Content-Type': 'application/json' } }, o || {}); return fetch(u, o).then(function (r) { if (!r.ok && r.status === 404) return { ok: false, data: { error: 'AI 3D requires a backend API endpoint (not connected yet).' } }; return r.json().catch(function () { return {} }).then(function (d) { return { ok: r.ok, data: d } }) }).catch(function () { return { ok: false, data: { error: 'Cannot reach the server.' } } })
   }
   function aiUI() {
      var b = Q('#aibox'); if (!b) return; var h = '<label>AI full 3D model</label>';
      if (AI.status === 'queued' || AI.status === 'processing') h += '<div class="aibar"><i style="width:' + Math.max(5, AI.progress || 0) + '%"></i></div><small>' + (AI.status === 'queued' ? 'Waiting in the AI queue… (a few minutes)' : 'Sculpting your plushie… ' + (AI.progress || 0) + '%') + '</small>';
      else if (AI.status === 'ready') h += '<label style="margin:4px 0"><input type="checkbox" id="dai-use"' + (P.ai ? ' checked' : '') + '> Use the AI-made model</label><small>Sculpted all the way round from your drawing.</small>';
      else { h += '<button class="opt" id="dai" style="width:100%;margin-bottom:6px">' + (AI.status === 'failed' ? 'Try AI 3D again' : 'Generate full 3D with AI') + '</button><small>Builds a real 360° model on the server (takes a few minutes).</small>'; if (AI.error) h += '<small class="aierr">' + escH(AI.error) + '</small>' }
      b.innerHTML = h
   }
   function genAI() {
      if (!SRC || !info) { toast('Upload a drawing first'); return } saveD(false); if (!rec || !rec.id) { toast('Save the design first'); return }
      AI = { status: 'queued', progress: 0 }; aiUI(); jf('/api/designs/' + rec.id + '/generate3d', { method: 'POST' }).then(function (r) { if (!r.ok) { AI = { status: 'failed', error: r.data.error || 'Could not start the AI model' }; aiUI(); return } AI = { id: r.data.id, status: r.data.status, progress: r.data.progress || 0 }; aiUI(); poll() })
   }
   function poll() {
      clearTimeout(pt); if (!AI.id) return; jf('/api/models/' + AI.id).then(function (r) {
         if (!r.ok) { AI = { status: 'failed', error: r.data.error || 'Lost contact with the server' }; aiUI(); return } AI.status = r.data.status; AI.progress = r.data.progress || 0; AI.error = r.data.error; aiUI();
         if (r.data.status === 'ready') loadGLB(); else if (r.data.status !== 'failed') pt = setTimeout(poll, 4000)
      })
   }
   function loadGLB() {
      if (!THREE.GLTFLoader) { AI = { status: 'failed', error: 'The 3D file loader did not load.' }; aiUI(); return }
      new THREE.GLTFLoader().load('/api/models/' + AI.id + '/glb', function (g) { GLBSRC = g.scene; if (P.ai === undefined || AI.fresh) P.ai = 1; P.ai = 1; aiUI(); rebuild(false) }, undefined, function () { AI = { status: 'failed', error: 'Could not load the 3D file.' }; aiUI() })
   }
   function buildAI() {
      msg.style.display = 'none'; while (grp.children.length) grp.remove(grp.children[0]); mats = [];
      var o = GLBSRC.clone(true); o.traverse(function (n) { if (n.isMesh && n.material && !Array.isArray(n.material)) { n.material = n.material.clone(); var m = n.material; m.metalness = 0; m.roughness = Math.max(m.roughness || 0, .85); if (m.color) m.color.multiply(new THREE.Color(P.tint)); n.castShadow = n.receiveShadow = true; mats.push(m) } });
      var b = new THREE.Box3().setFromObject(o), k = P.size / Math.max(b.max.y - b.min.y, 1e-3); o.scale.multiplyScalar(k); o.updateMatrixWorld(true); b.setFromObject(o); var c = b.getCenter(new THREE.Vector3()); o.position.set(-c.x, -b.min.y, -c.z); grp.add(o);
      var sz = b.getSize(new THREE.Vector3()); accs(P.size / 25, 0, sz.y, sz.z / 2, 0, sz.y / 2); applyView(); dims(sz.x, sz.y, sz.z); if (CT) CT.target.set(0, P.size / 2, 0)
   }
   function accs(u, tx, ty, zm, cxm, cym) {
      function am(c) { var m = new THREE.MeshStandardMaterial({ color: c, roughness: .8 }); mats.push(m); return m } function ad(g, m, x, y, z) { var o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; grp.add(o); return o }
      if (P.acc.indexOf('bow') > -1) { var bm = am('#ff6f91'); ad(new THREE.ConeGeometry(1.8 * u, 3 * u, 16), bm, tx - 2.2 * u, ty, zm * .4).rotation.z = -1.57; ad(new THREE.ConeGeometry(1.8 * u, 3 * u, 16), bm, tx + 2.2 * u, ty, zm * .4).rotation.z = 1.57; ad(new THREE.SphereGeometry(.9 * u, 16, 12), bm, tx, ty, zm * .4) }
      if (P.acc.indexOf('hat') > -1) { var hm = am('#7a56c9'); ad(new THREE.CylinderGeometry(3.6 * u, 3.8 * u, .5 * u, 32), hm, tx, ty + .1 * u, 0); ad(new THREE.CylinderGeometry(2.2 * u, 2.5 * u, 3.2 * u, 32), hm, tx, ty + 1.8 * u, 0) }
      if (P.acc.indexOf('badge') > -1) ad(new THREE.CylinderGeometry(1.2 * u, 1.2 * u, .3 * u, 24), am('#ffd23f'), cxm, cym, zm + .15 * u).rotation.x = Math.PI / 2;
   }
   function rebuild(mk) {
      if (R && P.ai && GLBSRC) { buildAI(); return } if (!IMG || !R) return; if (mk || !info) { info = mkMask(); if (!info) { msg.textContent = 'Could not find a drawing in this picture. Try a plain background.'; msg.style.display = 'grid'; return } }
      msg.style.display = 'none'; while (grp.children.length) grp.remove(grp.children[0]); mats = [];[tex, texB, tsoft, bump].forEach(function (t) { if (t && t.dispose) t.dispose() });
      var base = bleed(copyC(IMG)); tex = mkTex(base); tsoft = mkTex(softOf(base)); texB = P.back == 'mirror' ? tex : P.back == 'plain' ? mkTex(plainC()) : tsoft; bump = fibre();
      var I = info, W = I.W, x0 = Math.max(0, I.minx - 1), y0 = Math.max(0, I.miny - 1), x1 = Math.min(W - 1, I.maxx + 1), y1 = Math.min(I.H - 1, I.maxy + 1), w = x1 - x0 + 1, h = y1 - y0 + 1, s = P.size / Math.max(w, h), zm = I.maxd * s * P.puff, pos = [], bp = [], uv = [], sdA = [], fi = [], bi = [], i, j, D = I.d, Z = new Float32Array(w * h);
      for (j = 0; j < h; j++)for (i = 0; i < w; i++) { var dd = D[(y0 + j) * W + x0 + i], rr = I.R[(y0 + j) * W + x0 + i]; Z[j * w + i] = dd > 0 ? Math.sqrt(Math.max(0, dd * (2 * rr - dd))) * s * P.puff : 0 }
      for (var it = 0; it < 3; it++) { var Z2 = new Float32Array(Z); for (j = 1; j < h - 1; j++)for (i = 1; i < w - 1; i++) { var p = j * w + i; if (!Z[p]) continue; Z2[p] = Z[p] * .5 + (Z[p - 1] + Z[p + 1] + Z[p - w] + Z[p + w]) * .125 } Z = Z2 }
      for (j = 0; j < h; j++)for (i = 0; i < w; i++) { var cx = x0 + i, cy = y0 + j, z = Z[j * w + i], X = (i - (w - 1) / 2) * s, Y = (h - 1 - j) * s; pos.push(X, Y, z); bp.push(X, Y, -z); uv.push((cx + .5) / W, 1 - (cy + .5) / I.H); sdA.push(D[cy * W + cx]) }
      for (j = 0; j < h - 1; j++)for (i = 0; i < w - 1; i++) { var o = (y0 + j) * W + x0 + i; if (!(D[o] > 0 || D[o + 1] > 0 || D[o + W] > 0 || D[o + W + 1] > 0)) continue; var a = j * w + i, e = a + w; fi.push(a, e, a + 1, a + 1, e, e + 1); bi.push(a, a + 1, e, a + 1, e + 1, e) }
      function geo(p, ix) { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('sd', new THREE.Float32BufferAttribute(sdA, 1)); g.setIndex(ix); g.computeVertexNormals(); return g }
      var fb = FAB[P.fab];[[geo(pos, fi), 1, tex], [geo(bp, bi), .85, texB]].forEach(function (p) { var m = new THREE.MeshStandardMaterial({ map: p[2], bumpMap: bump, bumpScale: fb[1] * .5, roughness: fb[0], color: new THREE.Color(P.tint).multiplyScalar(p[1]) }); patch(m, tsoft); m.userData.fab = 1; m.userData.t = p[2]; mats.push(m); var me = new THREE.Mesh(p[0], m); me.castShadow = me.receiveShadow = true; grp.add(me) });
      var fb = FAB[P.fab];[[geo(pos, fi), 1, tex], [geo(bp, bi), .85, texB]].forEach(function (p) {
         var m = new THREE.MeshStandardMaterial({ map: p[2], bumpMap: bump, bumpScale: fb[1] * .5, roughness: fb[0], color: new THREE.Color(P.tint).multiplyScalar(p[1]) });
         // make material double‑sided and repeat texture for better side appearance
         m.side = THREE.DoubleSide;
         if (m.map) {
            m.map.wrapS = THREE.RepeatWrapping;
            m.map.wrapT = THREE.RepeatWrapping;
            m.map.repeat.set(3, 3);
         } patch(m, tsoft); m.userData.fab = 1; m.userData.t = p[2]; mats.push(m); var me = new THREE.Mesh(p[0], m); me.castShadow = me.receiveShadow = true; grp.add(me)
      });
      var u = P.size / 25, tx = 0, tn = 0; for (j = I.miny; j < I.miny + 4 && j <= I.maxy; j++)for (i = I.minx; i <= I.maxx; i++)if (I.m[j * W + i]) { tx += i; tn++ } tx = ((tx / Math.max(1, tn)) - x0 - (w - 1) / 2) * s; var ty = (h - 1 - (I.miny - y0)) * s;
      var cxm = 0, cym = 0, cn = 0; for (j = I.miny; j <= I.maxy; j++)for (i = I.minx; i <= I.maxx; i++)if (I.m[j * W + i]) { cxm += i; cym += j; cn++ } cxm = (cxm / cn - x0 - (w - 1) / 2) * s; cym = (h - 1 - (cym / cn - y0)) * s;
      accs(u, tx, ty, zm, cxm, cym);
      applyView(); dims(w * s, h * s, zm * 2); if (CT) CT.target.set(0, P.size / 2, 0); var pt = fmtPrice(calcPrice(P, 'drawing').total), dbEl = Q('#dpnl .dest b'); if (dbEl) dbEl.textContent = pt; if (on && Q('#priceBtn')) Q('#priceBtn').textContent = 'Est. ' + pt
   }
   function dims(w, h, d) { if (on) Q('#dims').innerHTML = 'HEIGHT: ' + h.toFixed(1) + ' CM<br>WIDTH: ' + w.toFixed(1) + ' CM<br>DEPTH: ' + d.toFixed(1) + ' CM' }
   function applyView() { document.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.toggle('on', b.dataset.mode == vm) }); mats.forEach(function (m) { m.wireframe = vm == 'wire'; if (m.userData.fab && m.userData.t) { m.map = vm == 'mat' ? null : m.userData.t; m.needsUpdate = true } }) }
   function snap3(w) {
      var bg = SC.background, fg = SC.fog, p = CAM.position.clone(), t = CT.target.clone(); GR.forEach(function (o) { o.visible = false }); SC.background = new THREE.Color(0xf3e8f5); SC.fog = null;
      CAM.position.set(0, P.size * .6, P.size * 2.4 + 10); CAM.lookAt(0, P.size / 2, 0); R.render(SC, CAM); var k = document.createElement('canvas'); k.width = k.height = w; var x = k.getContext('2d'), s = R.domElement, q = Math.min(s.width, s.height);
      x.fillStyle = '#f3e8f5'; x.fillRect(0, 0, w, w); x.drawImage(s, (s.width - q) / 2, (s.height - q) / 2, q, q, 0, 0, w, w); GR.forEach(function (o) { o.visible = true }); SC.background = bg; SC.fog = fg; CAM.position.copy(p); CT.target.copy(t); CT.update(); R.render(SC, CAM); return k.toDataURL('image/jpeg', .8)
   }
   /* ---- mode switch ---- */
   function setOn(v) {
      on = v; ST.classList.toggle('dmode', v); Q('#dtg').checked = v; var ck = Q('#check');
      var pb = Q('#priceBtn'); if (v) { var c = window.cur && db.filter(function (x) { return x.id === cur })[0]; prevCur = c && c.kind === 'drawing' ? null : window.cur; dimsOld = Q('#dims').innerHTML; checkOld = ck.textContent; ck.textContent = 'Submit for verification'; if (rec) setCur(rec.id); init3(); panel(); resz(); if (IMG) rebuild(false); else { msg.style.display = 'grid'; msg.textContent = 'Upload a drawing to see it as a plushie' } }
      else { Q('#dims').innerHTML = dimsOld; ck.textContent = checkOld || 'Check design'; if (pb) pb.textContent = 'Est. ' + fmtPrice(calcPrice(cfg, 'scratch').total); setCur(prevCur); Q('#stat').textContent = '' }
   }
   Q('#dtg').onchange = function (e) { setOn(e.target.checked) };
   function load(src, cb) { var im = new Image(); im.onload = function () { IMG = toCanvas(im); cb && cb() }; im.onerror = function () { toast('Could not read that image') }; im.src = src }
   function saveD(sub) {
      if (!SRC || !info) { toast('Upload a drawing first'); return }
      var d = rec; if (!d || d.kind !== 'drawing') { d = { id: Date.now(), owner: me(), note: '', kind: 'drawing', cfg: Object.assign({}, C0), verify: { state: 'draft' } }; db.unshift(d) }
      var nw = JSON.parse(JSON.stringify(P)), ch = d.drawing && (d.drawing.src !== SRC || JSON.stringify(d.drawing.params) !== JSON.stringify(nw)), v = d.verify || { state: 'draft' };
      if (sub && v.state === 'approved' && !ch) { toast('This design is already approved'); return }
      if (ch && (v.state === 'pending' || v.state === 'approved')) { v = { state: 'draft' }; toast('Changes need to be verified again') }
      d.name = P.name || 'My drawing plushie'; d.drawing = { src: SRC, params: nw, analysis: info.an }; d.estimated_price = calcPrice(d, 'drawing').total; d.thumb = snap3(320);
      if (sub) v = { state: 'pending', at: Date.now() }; d.verify = v; d.status = v.state === 'pending' ? 'Not verified' : v.state === 'approved' ? 'Approved' : v.state === 'rejected' ? 'Rejected' : 'Draft';
      save(); setCur(d.id); rec = d; SRC = d.drawing.src; panel(); Q('#stat').textContent = 'Drawing design: ' + d.status; if (sub) toast('Sent to our team for verification')
   }
   /* ---- events ---- */
   ST.addEventListener('click', function (e) {
      if (!on) return; var b = e.target.closest && e.target.closest('button'); if (!b || b.closest('#dpnl')) return; var id = b.id, h = true;
      if (b.dataset.v) view(b.dataset.v); else if (b.dataset.mode) { vm = b.dataset.mode; applyView() }
      else if (id === 'undo') { if (hist.length) { fut.push(JSON.stringify(P)); restore(hist.pop()) } } else if (id === 'redo') { if (fut.length) { hist.push(JSON.stringify(P)); restore(fut.pop()) } }
      else if (id === 'reset') { push(); P = Object.assign({}, P0, { acc: [] }); panel(); rebuild(true) } else if (id === 'save') saveD(false); else if (id === 'check') saveD(true); else if (id === 'priceBtn') showReceipt(P, 'drawing', P.name || 'My drawing plushie'); else h = false;
      if (h) { e.stopPropagation(); e.preventDefault() }
   }, true);
   pn.addEventListener('pointerdown', function (e) { if (e.target.type === 'range') push() });
   pn.addEventListener('input', function (e) { var t = e.target; if (t.id === 'dnm') { P.name = t.value; return } if (t.dataset.k) { var k = t.dataset.k; P[k] = +t.value; t.previousElementSibling.querySelector('b').textContent = t.value; clearTimeout(t0); t0 = setTimeout(function () { rebuild(k === 'bg') }, k === 'bg' ? 250 : 60) } });
   pn.addEventListener('click', function (e) {
      var t = e.target, id = t.id;
      if (id === 'dup') { Q('#dfi').click(); return } if (id === 'drcp') { showReceipt(P, 'drawing', P.name || 'My drawing plushie'); return } if (id === 'dai') { genAI(); return } if (id === 'dai-use') { push(); P.ai = t.checked ? 1 : 0; panel(); rebuild(false); return } if (id === 'dsave') { saveD(false); return } if (id === 'dsub') { saveD(true); return }
      if (t.dataset.b) { push(); P.back = t.dataset.b } else if (t.dataset.f) { push(); P.fab = t.dataset.f } else if (t.dataset.t) { push(); P.tint = t.dataset.t } else if (t.dataset.a) { push(); var i = P.acc.indexOf(t.dataset.a); i > -1 ? P.acc.splice(i, 1) : P.acc.push(t.dataset.a) } else if (id === 'dst') { push(); P.stitch = t.checked ? 1 : 0 } else return;
      panel(); rebuild(false)
   });
   pn.addEventListener('change', function (e) {
      var t = e.target; if (t.id !== 'dfi' || !t.files[0]) return; var f = t.files[0]; if (!/^image\//.test(f.type)) { toast('Please choose an image file'); return }
      var r = new FileReader(); r.onload = function () { load(r.result, function () { SRC = IMG.getContext('2d') && hasAlpha(IMG) ? IMG.toDataURL('image/png') : IMG.toDataURL('image/jpeg', .85); if (!P.name) P.name = f.name.replace(/\.[^.]+$/, '').slice(0, 40); info = null; AI = { status: 'none' }; GLBSRC = null; P.ai = 0; panel(); rebuild(true) }) }; r.readAsDataURL(f)
   });
   /* start: reopen a saved drawing design or an upload passed from customization.html */
   var c0 = window.cur && db.filter(function (x) { return x.id === cur })[0];
   if (c0 && c0.kind === 'drawing' && c0.drawing) { rec = c0; SRC = c0.drawing.src; P = Object.assign({}, P0, c0.drawing.params, { acc: (c0.drawing.params.acc || []).slice() }); if (c0.model3d && c0.model3d.status === 'ready') AI = { id: c0.model3d.id, status: 'ready', progress: 100 }; load(SRC, function () { setOn(true); rebuild(true); if (AI.status === 'ready') loadGLB() }) }
   else { var upSrc = ssGet('myop_drawing_upload'), upName = ssGet('myop_drawing_name'); if (upSrc) { ssSet('myop_drawing_upload', null); ssSet('myop_drawing_name', null); load(upSrc, function () { SRC = upSrc.indexOf('/uploads/') === 0 ? upSrc : (IMG.getContext('2d') && hasAlpha(IMG) ? IMG.toDataURL('image/png') : IMG.toDataURL('image/jpeg', .85)); if (upName && !P.name) P.name = upName; info = null; AI = { status: 'none' }; GLBSRC = null; P.ai = 0; setOn(true); rebuild(true) }) } }
})();
