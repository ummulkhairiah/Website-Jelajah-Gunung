import mongoose from 'mongoose';

const trailSchema = new mongoose.Schema({
  mountainId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mountain', required: true },
  trailName: { type: String, required: true },
  startPoint: { type: String, required: true },
  distance: { type: Number, required: true }, // in km
  description: { type: String, default: '' }
}, {
  timestamps: true
});

const Trail = mongoose.model('Trail', trailSchema);
export default Trail;
