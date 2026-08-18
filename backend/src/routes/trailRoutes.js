import express from 'express';
import {
  getTrails,
  getTrailById,
  createTrail,
  updateTrail,
  deleteTrail,
  generateTrailDescription
} from '../controllers/trailController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * /api/trails:
 *   get:
 *     summary: Retrieve a list of trails
 *     tags: [Trails]
 *     parameters:
 *       - in: query
 *         name: mountainId
 *         schema:
 *           type: string
 *         description: Optional ID of the mountain to filter trails
 *     responses:
 *       200:
 *         description: A list of trails.
 */
router.get('/', getTrails);

/**
 * @swagger
 * /api/trails/{id}:
 *   get:
 *     summary: Get a trail by ID
 *     tags: [Trails]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Trail details.
 *       404:
 *         description: Trail not found.
 */
router.get('/:id', getTrailById);

/**
 * @swagger
 * /api/trails:
 *   post:
 *     summary: Create a new trail
 *     tags: [Trails]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - mountainId
 *               - trailName
 *               - startPoint
 *               - distance
 *             properties:
 *               mountainId:
 *                 type: string
 *               trailName:
 *                 type: string
 *               startPoint:
 *                 type: string
 *               distance:
 *                 type: number
 *     responses:
 *       201:
 *         description: Trail created successfully.
 */
router.post('/', requireAuth, requireAdmin, createTrail);

/**
 * @swagger
 * /api/trails/{id}:
 *   put:
 *     summary: Update a trail
 *     tags: [Trails]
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
 *               trailName:
 *                 type: string
 *               startPoint:
 *                 type: string
 *               distance:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Trail updated successfully.
 */
router.put('/:id', requireAuth, requireAdmin, updateTrail);

/**
 * @swagger
 * /api/trails/{id}:
 *   delete:
 *     summary: Delete a trail
 *     tags: [Trails]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Trail deleted successfully.
 */
router.delete('/:id', requireAuth, requireAdmin, deleteTrail);

/**
 * @swagger
 * /api/trails/{id}/generate-description:
 *   post:
 *     summary: Generate trail description using Generative AI (Ollama)
 *     tags: [Trails]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Trail description generated successfully.
 */
router.post('/:id/generate-description', requireAuth, requireAdmin, generateTrailDescription);

export default router;
