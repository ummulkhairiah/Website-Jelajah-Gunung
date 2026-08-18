import Trail from '../models/Trail.js';
import Mountain from '../models/Mountain.js';
import { AI_ENDPOINT, generateWithAi } from '../config/ai.js';

// GET /trails
export const getTrails = async (req, res) => {
  try {
    const { mountainId } = req.query;
    const filter = mountainId ? { mountainId } : {};
    const trails = await Trail.find(filter).populate('mountainId', 'name').sort({ createdAt: -1 });
    res.json(trails);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving trails', error: error.message });
  }
};

// GET /trails/:id
export const getTrailById = async (req, res) => {
  try {
    const trail = await Trail.findById(req.params.id).populate('mountainId', 'name');
    if (!trail) {
      return res.status(404).json({ message: 'Trail not found' });
    }
    res.json(trail);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving trail', error: error.message });
  }
};

// POST /trails
export const createTrail = async (req, res) => {
  try {
    const { mountainId, trailName, startPoint, distance } = req.body;

    if (!mountainId || !trailName || !startPoint || distance === undefined) {
      return res.status(400).json({ message: 'All fields (mountainId, trailName, startPoint, distance) are required' });
    }

    const mountain = await Mountain.findById(mountainId);
    if (!mountain) {
      return res.status(404).json({ message: 'Associated mountain not found' });
    }

    const newTrail = new Trail({
      mountainId,
      trailName,
      startPoint,
      distance: Number(distance),
      description: ''
    });

    const savedTrail = await newTrail.save();
    res.status(201).json(savedTrail);
  } catch (error) {
    res.status(500).json({ message: 'Error creating trail', error: error.message });
  }
};

// PUT /trails/:id
export const updateTrail = async (req, res) => {
  try {
    const { trailName, startPoint, distance, description } = req.body;

    const trail = await Trail.findById(req.params.id);
    if (!trail) {
      return res.status(404).json({ message: 'Trail not found' });
    }

    if (trailName !== undefined) trail.trailName = trailName;
    if (startPoint !== undefined) trail.startPoint = startPoint;
    if (distance !== undefined) trail.distance = Number(distance);
    if (description !== undefined) trail.description = description;

    const updatedTrail = await trail.save();
    res.json(updatedTrail);
  } catch (error) {
    res.status(500).json({ message: 'Error updating trail', error: error.message });
  }
};

// DELETE /trails/:id
export const deleteTrail = async (req, res) => {
  try {
    const trail = await Trail.findByIdAndDelete(req.params.id);
    if (!trail) {
      return res.status(404).json({ message: 'Trail not found' });
    }
    res.json({ message: 'Trail deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting trail', error: error.message });
  }
};

// POST /trails/:id/generate-description
export const generateTrailDescription = async (req, res) => {
  try {
    const trail = await Trail.findById(req.params.id).populate('mountainId');
    if (!trail) {
      return res.status(404).json({ message: 'Trail not found' });
    }

    const mountainName = trail.mountainId ? trail.mountainId.name : 'Gunung';
    const mountainLoc = trail.mountainId ? trail.mountainId.location : '';

    const prompt = `Buatkan deskripsi menarik untuk jalur pendakian bernama "${trail.trailName}" pada gunung "${mountainName}" di daerah "${mountainLoc}" dengan titik awal pendakian "${trail.startPoint}" dan jarak tempuh ${trail.distance} km. Tulis dalam 2-3 paragraf, bahasa Indonesia, gaya informatif dan ramah bagi pendaki.`;

    console.log(`Sending prompt to Ollama API at ${AI_ENDPOINT} for trail description...`);
    const generatedText = await generateWithAi(prompt);

    trail.description = generatedText.trim();
    await trail.save();

    res.json({
      message: 'Trail description generated successfully',
      description: trail.description
    });
  } catch (error) {
    console.error('AI integration error for trail:', error);
    res.status(502).json({
      message: 'Gagal menghubungi layanan AI (Ollama). Silakan coba lagi nanti.',
      error: error.message
    });
  }
};
