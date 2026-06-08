import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth.routes';
import jobRoutes from './routes/job.routes';
import searchRoutes from './routes/search.routes';
import profileRoutes from './routes/profile.routes';
import applicationRoutes from './routes/application.routes';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (_req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/jobs', searchRoutes);  // /search must be before /:id
app.use('/api/v1/jobs', jobRoutes);
app.use('/api/v1/profiles', profileRoutes);
app.use('/api/v1/applications', applicationRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  mongoose
    .connect(process.env.MONGODB_URI as string)
    .then(() => {
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err: unknown) => {
      console.error('MongoDB connection error:', err);
      process.exit(1);
    });
}

export { app };
