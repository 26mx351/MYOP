require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const multer = require('multer');

const { connectDB } = require('./db');
const { User, Asset, Upload, Design, ValidationReport, Review, Model3D, nextId } = require('./models');
const { UPLOAD_DIR, ensureUploadDir, saveDataUrl } = require('./storage');

const PORT = process.env.PORT || 3000;
const CUSTOMER_STATUSES = ['Draft', 'Submitted', 'Not verified'];
const CUSTOMER_VERIFY = ['draft', 'pending'];
const ALL_VERIFY = ['draft', 'pending', 'approved', 'rejected'];

ensureUploadDir();

const uploadMw = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
      cb(null, `upload-${Date.now()}-${Math.random().toString(16).slice(2, 10)}${ext}`);
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 }
});

function pubUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

function toClientDesign(d, ownerName) {
  const obj = {
    id: d.id,
    name: d.name,
    owner: ownerName || (d.user_id && d.user_id.name) || 'Unknown',
    kind: d.kind || 'scratch',
    cfg: d.cfg || {},
    status: d.status || 'Draft',
    estimated_price: d.estimated_price || 0,
    note: d.note || '',
    thumb: d.thumb || '',
    verify: d.verify || { state: 'draft' },
    updated: d.updatedAt ? new Date(d.updatedAt).getTime() : Date.now()
  };
  if (d.drawing && d.drawing.src) obj.drawing = d.drawing;
  if (d.model3d_id && typeof d.model3d_id === 'object' && d.model3d_id.id) {
    obj.model3d = {
      id: d.model3d_id.id,
      status: d.model3d_id.status,
      progress: d.model3d_id.progress || 0
    };
  }
  return obj;
}

function computeValidationFlags(d) {
  if (d.kind === 'drawing' && d.drawing && d.drawing.analysis) {
    const a = d.drawing.analysis;
    const flags = [
      a.cover < 0.08
        ? { level: 'bad', text: 'The drawing is very small in the frame; ask for a closer picture.' }
        : { level: 'ok', text: `Drawing fills ${Math.round((a.cover || 0) * 100)}% of the picture.` },
      a.colours > 40
        ? { level: 'warn', text: `Many colours (${a.colours}): needs printed fabric or multi-colour embroidery.` }
        : { level: 'ok', text: `Colour count is manageable (${a.colours || 0}).` },
      a.thin > 0.35
        ? { level: 'warn', text: 'Many thin parts: they may not hold stuffing; they could be thickened.' }
        : { level: 'ok', text: 'Shape is thick enough to stuff.' }
    ];
    const result = flags.some(f => f.level === 'bad') ? 'Needs changes' : flags.some(f => f.level === 'warn') ? 'Feasible with notes' : 'Feasible';
    return { result, flags };
  }
  const c = d.cfg || {};
  const a = c.acc || [];
  const cl = c.cloth || 'none';
  const f = c.fab || 'minky';
  const flags = [{ level: 'ok', text: 'Eyes and nose are embroidered, so there are no loose plastic parts.' }];
  let w = 0;
  if (/fur|shag|angora|rabbit|mohair/.test(f)) { w += 2; flags.push({ level: 'warn', text: 'Fur fabric is harder to cut and sew, and costs more.' }); }
  if (/velvet|boucle|sherpa|cashmere/.test(f)) { w += 1; flags.push({ level: 'warn', text: 'Velvet needs careful sewing to avoid marks.' }); }
  if (c.body === 'chubby') { w += 1; flags.push({ level: 'warn', text: 'Chubby body needs extra fabric and stuffing.' }); }
  if (c.ears === 'floppy') flags.push({ level: 'warn', text: 'Floppy ears must be sewn flat and lightly stuffed.' });
  if (/^(hoodie|jacket|dress|theme)/.test(cl)) { w += 2; flags.push({ level: 'warn', text: 'The outfit is a separate garment with complex sewing.' }); }
  else if (cl !== 'none') { w += 1; flags.push({ level: 'ok', text: 'The outfit can be made as a simple garment.' }); }
  if (c.glasses && c.glasses !== 'none') { w += 1; flags.push({ level: 'warn', text: 'Glasses are a small detail and need to be embroidered or made from felt.' }); }
  ['shoes', 'bag', 'hat'].forEach(k => {
    const has = k === 'hat' ? ((c.hat && c.hat !== 'none') || a.includes('hat')) : a.some(x => x.startsWith(k));
    if (has) { w += 1; flags.push({ level: 'warn', text: `The ${k} is a separate small part and must be stitched securely.` }); }
  });
  ['bow', 'scarf', 'badge', 'necklace', 'hair'].forEach(k => {
    if (a.some(x => x.startsWith(k))) flags.push({ level: 'ok', text: `The ${k} is a simple add-on.` });
  });
  if (c.size >= 35) { w += 1; flags.push({ level: 'warn', text: `Large size (${c.size} cm) needs more fabric and stuffing.` }); }
  const result = w >= 4 ? 'Needs changes' : w >= 2 ? 'Feasible with notes' : 'Feasible';
  return { result, flags };
}

async function start() {
  await connectDB(process.env.MONGODB_URI);

  const app = express();
  app.use(express.json({ limit: '15mb' }));

  /* Protect server/ from static file access and serve static frontend/uploads before session middleware */
  app.use('/server', (_req, res) => res.status(404).end());
  app.use('/uploads', express.static(UPLOAD_DIR));
  app.use(express.static(path.join(__dirname, '..')));

  app.use(session({
    secret: process.env.SESSION_SECRET || 'myop-dev-session-secret',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ client: mongoose.connection.getClient() }),
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 }
  }));

  async function loadUser(req, _res, next) {
    try {
      if (req.session && req.session.userId) {
        req.userDoc = await User.findById(req.session.userId);
        if (!req.userDoc) req.session.userId = null;
      }
      next();
    } catch (err) {
      next(err);
    }
  }

  function requireAuth(req, res, next) {
    if (!req.userDoc) return res.status(401).json({ error: 'Please sign in' });
    next();
  }

  app.use(loadUser);

  /* ---- Session & Auth ---- */
  app.get('/api/session', (req, res) => {
    res.json({
      user: req.userDoc ? pubUser(req.userDoc) : null,
      workspace: req.userDoc ? (req.userDoc.workspace || {}) : {}
    });
  });

  app.post('/api/auth/register', async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) {
      return res.status(400).json({ error: 'Enter your name, a valid email and a password of at least 8 characters.' });
    }
    if (await User.exists({ email })) {
      return res.status(409).json({ error: 'That email is already registered.' });
    }
    const id = await nextId('user');
    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({ id, name, email, password_hash, role: 'customer', workspace: {} });
    req.session.userId = user._id;
    res.status(201).json({ user: pubUser(user) });
  });

  async function handleLogin(role, req, res) {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const user = await User.findOne({ email, role });
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }
    req.session.userId = user._id;
    res.json({ user: pubUser(user) });
  }

  app.post('/api/auth/login', (req, res) => handleLogin('customer', req, res));
  app.post('/api/admin/login', (req, res) => handleLogin('admin', req, res));

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy(() => res.json({ ok: true }));
  });

  /* ---- Workspace (replaces sessionStorage across pages) ---- */
  app.put('/api/workspace', requireAuth, async (req, res) => {
    req.userDoc.workspace = req.body && typeof req.body === 'object' ? req.body : {};
    req.userDoc.markModified('workspace');
    await req.userDoc.save();
    res.json({ ok: true });
  });

  /* ---- Assets catalogue ---- */
  app.get('/api/assets', async (_req, res) => {
    const assets = await Asset.find().lean();
    res.json(assets);
  });

  /* ---- Uploads ---- */
  app.post('/api/uploads', requireAuth, uploadMw.single('file'), async (req, res) => {
    let fileUrl = '';
    let fileType = 'image/png';
    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
      fileType = req.file.mimetype || fileType;
    } else if (req.body && req.body.dataUrl) {
      const saved = saveDataUrl(req.body.dataUrl, 'upload');
      if (!saved) return res.status(400).json({ error: 'Invalid image data.' });
      fileUrl = saved.url;
      fileType = req.body.fileType || saved.mime;
    } else {
      return res.status(400).json({ error: 'No image uploaded.' });
    }
    const id = await nextId('upload');
    const doc = await Upload.create({
      id,
      user_id: req.userDoc._id,
      file_url: fileUrl,
      file_type: fileType,
      detected_colour: req.body.detectedColour || '',
      analysis: req.body.analysis || undefined
    });
    res.status(201).json({ id: doc.id, file_url: doc.file_url, file_type: doc.file_type, detected_colour: doc.detected_colour });
  });

  /* ---- Designs ---- */
  app.get('/api/designs', requireAuth, async (req, res) => {
    const filter = req.userDoc.role === 'admin' ? {} : { user_id: req.userDoc._id };
    const list = await Design.find(filter).populate('user_id', 'name').populate('model3d_id').sort({ updatedAt: -1 });
    res.json(list.map(d => toClientDesign(d)));
  });

  async function applyDesignFields(design, body, userDoc, isNew) {
    const isAdmin = userDoc.role === 'admin';
    if (body.name !== undefined) design.name = String(body.name || 'My plushie').slice(0, 80);
    if (body.cfg !== undefined) {
      design.cfg = body.cfg;
      if (body.cfg.pers) design.personality = body.cfg.pers;
      if (body.cfg.msg !== undefined) design.message = body.cfg.msg;
      design.markModified('cfg');
    }
    if (body.kind === 'drawing' || body.kind === 'scratch') design.kind = body.kind;
    if (typeof body.estimated_price === 'number' && body.estimated_price >= 0) design.estimated_price = Math.round(body.estimated_price);

    if (typeof body.thumb === 'string') {
      if (body.thumb.startsWith('data:image/')) {
        const savedThumb = saveDataUrl(body.thumb, 'thumb');
        if (savedThumb) design.thumb = savedThumb.url;
      } else {
        design.thumb = body.thumb;
      }
    }

    if (body.drawing && typeof body.drawing === 'object') {
      const dr = {
        src: body.drawing.src || '',
        params: body.drawing.params || {},
        analysis: body.drawing.analysis || {}
      };
      if (dr.src.startsWith('data:image/')) {
        const savedImg = saveDataUrl(dr.src, 'drawing');
        if (savedImg) {
          dr.src = savedImg.url;
          const uid = await nextId('upload');
          const up = await Upload.create({
            id: uid,
            user_id: userDoc._id,
            file_url: savedImg.url,
            file_type: savedImg.mime,
            analysis: dr.analysis
          });
          design.upload_id = up._id;
        }
      }
      design.drawing = dr;
      design.markModified('drawing');
    }

    const st = String(body.status || '');
    const v = body.verify || {};
    let adminDecided = false;

    if (isAdmin) {
      if (st && st !== design.status) { design.status = st; adminDecided = true; }
      if (ALL_VERIFY.includes(v.state)) {
        if (v.state !== (design.verify && design.verify.state)) adminDecided = true;
        design.verify = v;
        design.markModified('verify');
      }
      if (typeof body.note === 'string') design.note = body.note;
    } else {
      if (CUSTOMER_STATUSES.includes(st)) design.status = st;
      if (CUSTOMER_VERIFY.includes(v.state)) {
        design.verify = v;
        design.markModified('verify');
      }
    }

    await design.save();

    /* Save Validation_Reports snapshot on creation or submission */
    if (isNew || st === 'Submitted' || st === 'Not verified') {
      const rep = computeValidationFlags(design);
      await ValidationReport.create({
        design_id: design._id,
        result: rep.result,
        flags: rep.flags
      });
    }

    /* Save Reviews audit row when an admin approves/rejects/requests changes */
    if (isAdmin && adminDecided && (['Approved', 'Changes requested', 'Rejected'].includes(design.status) || ['approved', 'rejected'].includes((design.verify || {}).state))) {
      await Review.create({
        design_id: design._id,
        admin_id: userDoc._id,
        decision: design.status,
        comment: design.note || (design.verify && design.verify.reason) || '',
        estimated_days: design.verify && design.verify.days ? design.verify.days : undefined,
        eta: design.verify && design.verify.eta ? new Date(design.verify.eta) : undefined
      });
    }
  }

  app.post('/api/designs', requireAuth, async (req, res) => {
    const id = await nextId('design');
    const design = new Design({
      id,
      user_id: req.userDoc._id,
      status: 'Draft',
      verify: { state: 'draft' },
      note: ''
    });
    await applyDesignFields(design, req.body || {}, req.userDoc, true);
    res.status(201).json(toClientDesign(design, req.userDoc.name));
  });

  app.put('/api/designs/:id', requireAuth, async (req, res) => {
    const numId = Number(req.params.id);
    const query = req.userDoc.role === 'admin' ? { id: numId } : { id: numId, user_id: req.userDoc._id };
    const design = await Design.findOne(query).populate('user_id', 'name');
    if (!design) return res.status(404).json({ error: 'Design not found' });
    const ownerName = (design.user_id && design.user_id.name) || req.userDoc.name;
    await applyDesignFields(design, req.body || {}, req.userDoc, false);
    res.json(toClientDesign(design, ownerName));
  });

  /* ---- 360 AI 3D endpoints (ready for Tripo / Meshy / Hugging Face integration) ---- */
  app.post('/api/designs/:id/generate3d', requireAuth, async (req, res) => {
    res.status(501).json({ error: '360° AI 3D API key is not configured yet. Add your Tripo/Meshy/Hugging Face integration in server/index.js.' });
  });

  app.get('/api/models/:id', requireAuth, async (req, res) => {
    const m = await Model3D.findOne({ id: Number(req.params.id) });
    if (!m) return res.status(404).json({ error: '3D model job not found' });
    res.json({ id: m.id, status: m.status, progress: m.progress, error: m.error });
  });

  app.get('/api/models/:id/glb', requireAuth, async (_req, res) => {
    res.status(404).json({ error: 'GLB file not available yet.' });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  });

  app.listen(PORT, () => {
    console.log(`MYOP server running at http://localhost:${PORT}`);
  });
}

start().catch(err => {
  console.error('Failed to start MYOP server:', err.message);
  process.exit(1);
});
