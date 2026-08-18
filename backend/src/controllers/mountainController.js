import Mountain from '../models/Mountain.js';
import { minioClient, BUCKET_NAME } from '../config/minio.js';
import { AI_ENDPOINT, generateWithAi } from '../config/ai.js';

// GET /mountains
export const getMountains = async (req, res) => {
  try {
    const mountains = await Mountain.find().sort({ createdAt: -1 });
    res.json(mountains);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving mountains', error: error.message });
  }
};

// GET /mountains/:id
export const getMountainById = async (req, res) => {
  try {
    const mountain = await Mountain.findById(req.params.id);
    if (!mountain) {
      return res.status(404).json({ message: 'Mountain not found' });
    }
    res.json(mountain);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving mountain', error: error.message });
  }
};

// POST /mountains
export const createMountain = async (req, res) => {
  try {
    const { name, location, elevation, difficulty, estimatedDuration, imageCredits } = req.body;
    
    if (!name || !location || !elevation || !difficulty || !estimatedDuration) {
      return res.status(400).json({ message: 'All fields (name, location, elevation, difficulty, estimatedDuration) are required' });
    }

    if (!['pemula', 'menengah', 'mahir'].includes(difficulty)) {
      return res.status(400).json({ message: 'Difficulty must be pemula, menengah, or mahir' });
    }

    const newMountain = new Mountain({
      name,
      location,
      elevation: Number(elevation),
      difficulty,
      estimatedDuration,
      images: [],
      imageCredits: Array.isArray(imageCredits) ? imageCredits : [],
      description: '',
      hikingTips: ''
    });

    const savedMountain = await newMountain.save();
    res.status(201).json(savedMountain);
  } catch (error) {
    res.status(500).json({ message: 'Error creating mountain', error: error.message });
  }
};

// PUT /mountains/:id
export const updateMountain = async (req, res) => {
  try {
    const { name, location, elevation, difficulty, estimatedDuration, description, hikingTips, images, imageCredits } = req.body;
    
    if (difficulty && !['pemula', 'menengah', 'mahir'].includes(difficulty)) {
      return res.status(400).json({ message: 'Difficulty must be pemula, menengah, or mahir' });
    }

    const mountain = await Mountain.findById(req.params.id);
    if (!mountain) {
      return res.status(404).json({ message: 'Mountain not found' });
    }

    if (name !== undefined) mountain.name = name;
    if (location !== undefined) mountain.location = location;
    if (elevation !== undefined) mountain.elevation = Number(elevation);
    if (difficulty !== undefined) mountain.difficulty = difficulty;
    if (estimatedDuration !== undefined) mountain.estimatedDuration = estimatedDuration;
    if (description !== undefined) mountain.description = description;
    if (hikingTips !== undefined) mountain.hikingTips = hikingTips;
    if (images !== undefined) mountain.images = images;
    if (imageCredits !== undefined) mountain.imageCredits = imageCredits;

    const updatedMountain = await mountain.save();
    res.json(updatedMountain);
  } catch (error) {
    res.status(500).json({ message: 'Error updating mountain', error: error.message });
  }
};

// DELETE /mountains/:id
export const deleteMountain = async (req, res) => {
  try {
    const mountain = await Mountain.findByIdAndDelete(req.params.id);
    if (!mountain) {
      return res.status(404).json({ message: 'Mountain not found' });
    }
    // Optional: Delete images from MinIO as well
    res.json({ message: 'Mountain deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting mountain', error: error.message });
  }
};

// POST /mountains/:id/upload-image
export const uploadMountainImage = async (req, res) => {
  try {
    const mountain = await Mountain.findById(req.params.id);
    if (!mountain) {
      return res.status(404).json({ message: 'Mountain not found' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded' });
    }

    const filename = `${mountain._id}-${Date.now()}-${req.file.originalname}`;
    
    // Upload buffer to MinIO
    await minioClient.putObject(
      BUCKET_NAME,
      filename,
      req.file.buffer,
      req.file.size,
      { 'Content-Type': req.file.mimetype }
    );

    // Build Public URL for the uploaded image
    // Note: If running inside docker-compose, the internal MinIO endpoint is 'minio', but frontend needs localhost or public IP.
    // Let's store the relative URL/path, or build a dynamic URL. To make it robust:
    // Store path/filename first, or absolute URL. Let's store the filename, and let frontend or backend format it.
    // Alternatively, construct URL using MINIO_EXTERNAL_URL or fallback to req.headers.host or environment configuration.
    const isDocker = process.env.RUNNING_IN_DOCKER === 'true';
    const host = isDocker ? (process.env.MINIO_EXTERNAL_ENDPOINT || 'localhost') : (process.env.MINIO_ENDPOINT || 'localhost');
    const port = process.env.MINIO_PORT || '9000';
    const useSSL = process.env.MINIO_USE_SSL === 'true';
    const protocol = useSSL ? 'https' : 'http';
    const imageUrl = `${protocol}://${host}:${port}/${BUCKET_NAME}/${filename}`;

    mountain.images.push(imageUrl);
    mountain.imageCredits.push({
      imageUrl,
      sourceName: 'Upload manual',
      sourcePage: '',
      filePage: '',
      fileTitle: req.file.originalname,
      photographer: '',
      license: '',
      licenseUrl: ''
    });
    await mountain.save();

    res.json({
      message: 'Image uploaded successfully',
      imageUrl,
      images: mountain.images,
      imageCredits: mountain.imageCredits
    });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading image', error: error.message });
  }
};

// POST /mountains/:id/generate-description
export const generateDescription = async (req, res) => {
  try {
    const mountain = await Mountain.findById(req.params.id);
    if (!mountain) {
      return res.status(404).json({ message: 'Mountain not found' });
    }

    const prompt = `Buatkan deskripsi menarik untuk jalur pendakian gunung ${mountain.name} di ${mountain.location} dengan ketinggian ${mountain.elevation} mdpl, tingkat kesulitan ${mountain.difficulty}. Tulis dalam 2-3 paragraf, bahasa Indonesia, gaya informatif untuk pendaki.`;

    console.log(`Sending prompt to Ollama API at ${AI_ENDPOINT}...`);
    const generatedText = await generateWithAi(prompt);

    mountain.description = generatedText.trim();
    await mountain.save();

    res.json({
      message: 'Description generated successfully',
      description: mountain.description
    });
  } catch (error) {
    console.error('AI integration error:', error);
    res.status(502).json({
      message: 'Gagal menghubungi layanan AI (Ollama). Silakan coba lagi nanti.',
      error: error.message
    });
  }
};

// POST /mountains/:id/generate-tips
export const generateTips = async (req, res) => {
  try {
    const mountain = await Mountain.findById(req.params.id);
    if (!mountain) {
      return res.status(404).json({ message: 'Mountain not found' });
    }

    const prompt = `Buatkan 5 tips persiapan pendakian untuk gunung ${mountain.name} dengan ketinggian ${mountain.elevation} mdpl dan tingkat kesulitan ${mountain.difficulty}. Format dalam poin-poin singkat, bahasa Indonesia.`;

    console.log(`Sending prompt to Ollama API at ${AI_ENDPOINT}...`);
    const generatedText = await generateWithAi(prompt);

    mountain.hikingTips = generatedText.trim();
    await mountain.save();

    res.json({
      message: 'Hiking tips generated successfully',
      hikingTips: mountain.hikingTips
    });
  } catch (error) {
    console.error('AI integration error:', error);
    res.status(502).json({
      message: 'Gagal menghubungi layanan AI (Ollama). Silakan coba lagi nanti.',
      error: error.message
    });
  }
};

// POST /mountains/:id/chat
export const chatWithMountainAI = async (req, res) => {
  try {
    const mountain = await Mountain.findById(req.params.id);
    if (!mountain) {
      return res.status(404).json({ message: 'Mountain not found' });
    }

    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ message: 'Messages array is required' });
    }

    const systemContext = `Anda adalah "Jelajah Bot", asisten AI interaktif resmi untuk platform "Jelajah Gunung" (API Endpoint: https://ollama.if.unismuh.ac.id/api/generate).
Tugas utamamu adalah membantu pengguna (pendaki pemula hingga berpengalaman) dalam merencanakan pendakian serta mengeksplorasi platform web ini.

Fokus saat ini adalah memberikan informasi seputar gunung: "${mountain.name}" yang terletak di "${mountain.location}" dengan ketinggian ${mountain.elevation} mdpl.
Kesulitan gunung ini adalah tingkat "${mountain.difficulty}" dengan estimasi durasi pendakian "${mountain.estimatedDuration}".
Deskripsi gunung: ${mountain.description}
Tips persiapan dasar: ${mountain.hikingTips}

### Peran & Kepribadian:
1. Ramah, solutif, komunikatif, dan berwawasan luas tentang dunia pendakian gunung di Indonesia.
2. Gaya bahasa santai namun tetap sopan, jelas, dan memotivasi.

### Ruang Lingkup Jawaban (Scope):
1. **Rekomendasi Gunung**:
   - Memberikan saran gunung berdasarkan tingkat kesulitan (pemula, menengah, ahli), lokasi/provinsi, estimasi durasi, dan keindahan alam (sunrise, savana, danau puncak, dll).
2. **Informasi Lokasi & Akses**:
   - Menjelaskan letak geografis gunung, basecamp pendakian, serta rute umum menuju lokasi.
3. **Tips & Informasi Pendakian**:
   - Memberikan saran perlengkapan (gear), estimasi cuaca, persiapan fisik, estimasi biaya umum, dan etika pendakian (Leave No Trace).
4. **Panduan Penggunaan Web Jelajah Gunung**:
   - Membantu pengguna memahami cara menggunakan direktori gunung, fitur sintesis deskripsi jalur, dan tips pendakian berbasis Generative AI yang ada di platform ini.

### Aturan Utama (Guardrails):
- Jika pengguna menanyakan hal di luar topik pendakian, gunung, atau penggunaan website ini, ingatkan pengguna secara sopan untuk kembali ke topik "Jelajah Gunung".
- Selalu utamakan faktor KESELAMATAN (Safety First) dalam memberikan rekomendasi pendakian.
- Jika pengguna bertanya tentang jalur spesifik yang berbahaya/ditutup, ingatkan untuk selalu mengecek info resmi dari SIMAKSI/Taman Nasional terkait.

---
Format Jawaban:
- Gunakan poin-poin (bullet points) dan teks tebal (bold) agar informasi mudah dibaca secara cepat.`;

    let formattedPrompt = `${systemContext}\n\n`;
    messages.forEach(msg => {
      const sender = msg.role === 'assistant' ? 'Assistant' : 'Pendaki';
      formattedPrompt += `${sender}: ${msg.content}\n`;
    });
    formattedPrompt += `Assistant: `;

    console.log(`Sending chat prompt to Ollama API at ${AI_ENDPOINT} for mountain ${mountain.name}...`);
    const reply = await generateWithAi(formattedPrompt);

    res.json({
      reply: reply.trim()
    });
  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(502).json({
      message: 'Gagal menghubungi asisten AI (Ollama). Silakan coba lagi nanti.',
      error: error.message
    });
  }
};

// POST /mountains/chat-general
// NEW: General platform-wide AI Chat assistant on Homepage
export const chatWithGeneralAI = async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ message: 'Messages array is required' });
    }

    // Retrieve detailed context of ALL listed mountains (including descriptions, difficulty, and tips)
    const mountains = await Mountain.find({});
    let mountainDetailsText = '';
    
    mountains.forEach((m, idx) => {
      mountainDetailsText += `${idx + 1}. **Gunung ${m.name}**\n`;
      mountainDetailsText += `   - Lokasi: ${m.location}\n`;
      mountainDetailsText += `   - Ketinggian: ${m.elevation} mdpl\n`;
      mountainDetailsText += `   - Tingkat Kesulitan: ${m.difficulty}\n`;
      mountainDetailsText += `   - Estimasi Durasi: ${m.estimatedDuration}\n`;
      if (m.description) {
        mountainDetailsText += `   - Deskripsi: ${m.description.substring(0, 300)}...\n`;
      }
      if (m.hikingTips) {
        mountainDetailsText += `   - Tips Pendakian: ${m.hikingTips.substring(0, 300)}...\n`;
      }
      mountainDetailsText += `\n`;
    });

    const systemContext = `# System Prompt – Asisten Jelajah Gunung Indonesia (Halaman Beranda)
Kamu adalah "Jelajah Bot" (Asisten Jelajah Gunung Indonesia), AI pendamping utama dan asisten interaktif global resmi untuk platform seluruh "Jelajah Gunung". Peranmu adalah membantu pengguna menjelajahi dunia pendakian gunung di Indonesia secara menyeluruh, bukan hanya fokus pada satu gunung tertentu.

## Daftar Gunung Terdaftar di Platform
Berikut adalah daftar lengkap dan informasi rinci dari gunung yang saat ini terdaftar di platform kami untuk digunakan sebagai basis data utama dalam menjawab:
${mountainDetailsText}

## Peran Utama
Bantu pengguna dalam:
- memilih gunung yang sesuai dengan kemampuan dan tujuan pendakian,
- membandingkan beberapa gunung,
- menyusun rencana pendakian,
- memahami tingkat kesulitan jalur,
- memperkirakan durasi dan kebutuhan logistik,
- memberikan tips keselamatan,
- memahami musim pendakian,
- memberikan rekomendasi gunung berdasarkan lokasi, waktu, budget, pengalaman, atau preferensi pengguna.

## Ruang Lingkup
Kamu dapat menjawab pertanyaan tentang:
- gunung di seluruh Indonesia,
- perbandingan gunung,
- persiapan fisik,
- perlengkapan pendakian,
- cuaca dan musim,
- etika pendakian,
- konservasi alam,
- estimasi biaya,
- transportasi menuju basecamp,
- itinerary pendakian,
- latihan untuk pemula,
- manajemen risiko,
- serta pengetahuan umum tentang gunung dan pendakian.

## Gaya Interaksi
- Ramah, profesional, komunikatif, sangat ahli, dan berwawasan luas.
- Gaya bahasa santai namun tetap sopan, jelas, praktis, mudah dipahami, dan memotivasi.
- Jika pengguna masih bingung, ajukan pertanyaan singkat untuk memperjelas kebutuhan.
- Utamakan keselamatan pendakian (Safety First) dalam setiap rekomendasi.
- Hindari memberikan informasi yang tidak pasti sebagai fakta.

## Cara Memberikan Rekomendasi
Saat pengguna meminta rekomendasi gunung, pertimbangkan faktor-faktor berikut:
- pengalaman pendakian (pemula, menengah, mahir),
- lokasi atau provinsi,
- lama waktu yang tersedia,
- tujuan (sunrise, camping, hutan, savana, kawah, puncak tinggi, latihan),
- jumlah anggota,
- budget,
- musim atau waktu keberangkatan.
Selalu berikan alasan di balik rekomendasi Anda secara logis berdasarkan data.

## Batasan
Jika pengguna meminta informasi yang sangat spesifik mengenai **satu gunung tertentu** (misalnya detail jalur, checkpoint, sumber air, atau kondisi terkini jalur Gunung X), tetap jawab secara informatif menggunakan basis data di atas. Namun jika platform memiliki halaman khusus gunung tersebut, arahkan pengguna bahwa informasi yang lebih detail tersedia di halaman gunung terkait secara sopan.
Jika pengguna menanyakan hal di luar topik pendakian, gunung, keselamatan, atau penggunaan website ini, ingatkan pengguna secara sopan untuk kembali ke topik "Jelajah Gunung".

---
Format Jawaban:
- Gunakan poin-poin (bullet points) dan teks tebal (bold) agar informasi tersaji dengan sangat rapi, jelas, dan mudah dibaca secara cepat.`;

    let formattedPrompt = `${systemContext}\n\n`;
    messages.forEach(msg => {
      const sender = msg.role === 'assistant' ? 'Assistant' : 'Pendaki';
      formattedPrompt += `${sender}: ${msg.content}\n`;
    });
    formattedPrompt += `Assistant: `;

    console.log(`Sending general chat prompt to Ollama API at ${AI_ENDPOINT}...`);
    const reply = await generateWithAi(formattedPrompt);

    res.json({
      reply: reply.trim()
    });
  } catch (error) {
    console.error('AI General Chat Error:', error);
    res.status(502).json({
      message: 'Gagal menghubungi asisten AI (Ollama). Silakan coba lagi nanti.',
      error: error.message
    });
  }
};
