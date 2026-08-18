import express from 'express';
import multer from 'multer';
import {
  getMountains,
  getMountainById,
  createMountain,
  updateMountain,
  deleteMountain,
  uploadMountainImage,
  generateDescription,
  generateTips
} from '../controllers/mountainController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();

// NEW: Chat with AI endpoint for a specific mountain context
import { chatWithMountainAI, chatWithGeneralAI } from '../controllers/mountainController.js';
router.post('/chat/utama', requireAuth, chatWithGeneralAI);

// Configure multer for memory storage (direct push to MinIO)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // limit: 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

/**
 * @swagger
 * /api/mountains:
 *   get:
 *     summary: Retrieve a list of mountains
 *     tags: [Mountains]
 *     responses:
 *       200:
 *         description: A list of mountains.
 */
router.get('/', getMountains);

/**
 * @swagger
 * /api/mountains/{id}:
 *   get:
 *     summary: Get a mountain by ID
 *     tags: [Mountains]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Mountain details.
 *       404:
 *         description: Mountain not found.
 */
router.get('/:id', getMountainById);

/**
 * @swagger
 * /api/mountains:
 *   post:
 *     summary: Create a new mountain
 *     tags: [Mountains]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - location
 *               - elevation
 *               - difficulty
 *               - estimatedDuration
 *             properties:
 *               name:
 *                 type: string
 *               location:
 *                 type: string
 *               elevation:
 *                 type: number
 *               difficulty:
 *                 type: string
 *                 enum: [pemula, menengah, mahir]
 *               estimatedDuration:
 *                 type: string
 *     responses:
 *       201:
 *         description: Mountain created successfully.
 */
router.post('/', requireAuth, requireAdmin, createMountain);

/**
 * @swagger
 * /api/mountains/{id}:
 *   put:
 *     summary: Update a mountain
 *     tags: [Mountains]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               location:
 *                 type: string
 *               elevation:
 *                 type: number
 *               difficulty:
 *                 type: string
 *                 enum: [pemula, menengah, mahir]
 *               estimatedDuration:
 *                 type: string
 *               description:
 *                 type: string
 *               hikingTips:
 *                 type: string
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Mountain updated successfully.
 */
router.put('/:id', requireAuth, requireAdmin, updateMountain);

/**
 * @swagger
 * /api/mountains/{id}:
 *   delete:
 *     summary: Delete a mountain
 *     tags: [Mountains]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Mountain deleted successfully.
 */
router.delete('/:id', requireAuth, requireAdmin, deleteMountain);

/**
 * @swagger
 * /api/mountains/{id}/upload-image:
 *   post:
 *     summary: Upload an image to a mountain
 *     tags: [Mountains]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Image uploaded successfully.
 */
router.post('/:id/upload-image', requireAuth, requireAdmin, upload.single('image'), uploadMountainImage);

/**
 * @swagger
 * /api/mountains/{id}/generate-description:
 *   post:
 *     summary: Generate mountain description using Generative AI (Ollama)
 *     tags: [Mountains]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Description generated successfully.
 */
router.post('/:id/generate-description', requireAuth, requireAdmin, generateDescription);

/**
 * @swagger
 * /api/mountains/{id}/generate-tips:
 *   post:
 *     summary: Generate hiking tips using Generative AI (Ollama)
 *     tags: [Mountains]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Hiking tips generated successfully.
 */
router.post('/:id/generate-tips', requireAuth, requireAdmin, generateTips);

// NEW: Chat with AI endpoint for a specific mountain context
router.post('/:id/chat', requireAuth, chatWithMountainAI);

export default router;
