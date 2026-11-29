const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Asset, nextId } = require('./models');
const CAT = require('../js/catalog');

async function seedAdmin() {
  const hasAdmin = await User.exists({ role: 'admin' });
  if (hasAdmin) return;
  const email = (process.env.ADMIN_EMAIL || 'admin@myop.demo').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'admin12345';
  const id = await nextId('user');
  const password_hash = await bcrypt.hash(password, 10);
  await User.create({
    id,
    name: 'Admin',
    email,
    password_hash,
    role: 'admin',
    workspace: {}
  });
  console.log(`Seeded default admin account: ${email}`);
}

async function seedAssets() {
  if (!CAT || typeof CAT.all !== 'function') return;
  const existing = await Asset.countDocuments();
  if (existing > 0) return;
  const items = CAT.all().map((item, idx) => ({
    asset_id: `${item.type}:${item.value}:${idx}`,
    type: item.type,
    name: item.name,
    value: item.value,
    sub: item.sub || '',
    color: item.color || '',
    complexity_weight: item.complexity_weight || 0
  }));
  if (items.length) {
    await Asset.insertMany(items, { ordered: false }).catch(() => {});
    console.log(`Seeded ${items.length} catalogue assets into MongoDB`);
  }
}

async function connectDB(uri) {
  if (!uri || uri.includes('<db_password>') || uri.includes('YOUR_MONGODB_URI')) {
    throw new Error('Set your real MONGODB_URI in server/.env before starting the server.');
  }
  await mongoose.connect(uri, { family: 4, serverSelectionTimeoutMS: 15000 });
  console.log('Connected to MongoDB');
  await seedAdmin();
  await seedAssets();
}

module.exports = { connectDB };
