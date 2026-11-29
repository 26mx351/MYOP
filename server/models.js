const mongoose = require('mongoose');
const { Schema } = mongoose;

/* Auto-increment numeric IDs so existing frontend numeric IDs (cur, onclick="open_(id)") continue working */
const CounterSchema = new Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 100 }
});
const Counter = mongoose.model('Counter', CounterSchema);

async function nextId(name) {
  const doc = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return doc.seq;
}

const UserSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password_hash: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  workspace: { type: Schema.Types.Mixed, default: {} }
}, { timestamps: true });

const AssetSchema = new Schema({
  asset_id: { type: String, required: true, unique: true },
  type: { type: String, required: true, index: true },
  name: { type: String, required: true },
  value: { type: String, required: true },
  sub: { type: String },
  color: { type: String },
  complexity_weight: { type: Number, default: 0 }
}, { timestamps: true });

const UploadSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  file_url: { type: String, required: true },
  file_type: { type: String, default: 'image/png' },
  detected_colour: { type: String },
  analysis: {
    cover: Number,
    colours: Number,
    thin: Number
  }
}, { timestamps: true });

const DesignSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  upload_id: { type: Schema.Types.ObjectId, ref: 'Upload', default: null },
  model3d_id: { type: Schema.Types.ObjectId, ref: 'Model3D', default: null },
  kind: { type: String, enum: ['scratch', 'drawing'], default: 'scratch' },
  name: { type: String, default: 'My plushie' },
  personality: { type: String, default: 'Cuddly' },
  message: { type: String, default: '' },
  cfg: { type: Schema.Types.Mixed, default: {} },
  status: { type: String, default: 'Draft' },
  estimated_price: { type: Number, default: 499 },
  note: { type: String, default: '' },
  thumb: { type: String, default: '' },
  drawing: {
    src: String,
    params: Schema.Types.Mixed,
    analysis: {
      cover: Number,
      colours: Number,
      thin: Number
    }
  },
  verify: {
    state: { type: String, enum: ['draft', 'pending', 'approved', 'rejected'], default: 'draft' },
    at: Number,
    decided: Number,
    days: Number,
    eta: Number,
    reason: String
  }
}, { timestamps: true });

const ValidationReportSchema = new Schema({
  design_id: { type: Schema.Types.ObjectId, ref: 'Design', required: true, index: true },
  result: { type: String, required: true },
  flags: [{ level: String, text: String }]
}, { timestamps: true });

const ReviewSchema = new Schema({
  design_id: { type: Schema.Types.ObjectId, ref: 'Design', required: true, index: true },
  admin_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  decision: { type: String, required: true },
  comment: { type: String, default: '' },
  estimated_days: Number,
  eta: Date
}, { timestamps: true });

const Model3DSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  design_id: { type: Schema.Types.ObjectId, ref: 'Design', required: true, index: true },
  upload_id: { type: Schema.Types.ObjectId, ref: 'Upload', default: null },
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  provider: { type: String, default: 'none' },
  provider_task_id: { type: String, default: '' },
  status: { type: String, enum: ['queued', 'processing', 'ready', 'failed'], default: 'queued' },
  progress: { type: Number, default: 0 },
  glb_url: { type: String, default: '' },
  error: { type: String, default: '' }
}, { timestamps: true });

module.exports = {
  Counter,
  nextId,
  User: mongoose.model('User', UserSchema),
  Asset: mongoose.model('Asset', AssetSchema),
  Upload: mongoose.model('Upload', UploadSchema),
  Design: mongoose.model('Design', DesignSchema),
  ValidationReport: mongoose.model('ValidationReport', ValidationReportSchema),
  Review: mongoose.model('Review', ReviewSchema),
  Model3D: mongoose.model('Model3D', Model3DSchema)
};
