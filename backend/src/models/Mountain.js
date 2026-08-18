import mongoose from 'mongoose';

const imageCreditSchema = new mongoose.Schema({
  imageUrl: { type: String, default: '' },
  sourcePage: { type: String, default: '' },
  filePage: { type: String, default: '' },
  fileTitle: { type: String, default: '' },
  photographer: { type: String, default: '' },
  license: { type: String, default: '' },
  licenseUrl: { type: String, default: '' },
  sourceName: { type: String, default: '' }
}, { _id: false });

const mountainSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  elevation: { type: Number, required: true },
  difficulty: { type: String, enum: ['pemula', 'menengah', 'mahir'], required: true },
  estimatedDuration: { type: String, required: true },
  images: [{ type: String }], // References or URLs from MinIO
  imageCredits: [imageCreditSchema],
  description: { type: String, default: '' },
  hikingTips: { type: String, default: '' }
}, {
  timestamps: true
});

const Mountain = mongoose.model('Mountain', mountainSchema);
export default Mountain;
