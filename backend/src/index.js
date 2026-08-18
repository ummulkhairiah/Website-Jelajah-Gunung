import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import bcrypt from 'bcryptjs';

import { initMinio } from './config/minio.js';
import mountainRoutes from './routes/mountainRoutes.js';
import trailRoutes from './routes/trailRoutes.js';
import authRoutes from './routes/authRoutes.js';
import User from './models/User.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Meet requirements for CORS
app.use(cors());
app.use(express.json());

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/jelajah-gunung';
mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('Successfully connected to MongoDB.');

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@jelajahgunung.local').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin12345!';
    const adminName = process.env.ADMIN_NAME || 'Administrator';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await User.create({
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
        role: 'admin'
      });
      console.log(`Default admin created: ${adminEmail}`);
    }
  })
  .catch((err) => console.error('Error connecting to MongoDB:', err));

// Initialize MinIO Bucket
initMinio();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/mountains', mountainRoutes);
app.use('/api/trails', trailRoutes);

// Swagger Documentation Configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Jelajah Gunung API',
      version: '1.0.0',
      description: 'Platform Direktori Visual dengan Generative AI untuk Sintesis Deskripsi Jalur dan Tips Pendakian Otomatis - API Documentation',
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Local development server',
      },
    ],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Root Endpoint
app.get('/', (req, res) => {
  res.send('Welcome to Jelajah Gunung API. Go to /api-docs for API documentation.');
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
});
