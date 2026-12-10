const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { notFound, errorHandler, ApiError } = require('./middleware/errorHandler');

dotenv.config();

const authRoutes = require('./routes/authRoutes');
const communityRoutes = require('./routes/communityRoutes');
const postRoutes = require('./routes/postRoutes');
const commentRoutes = require('./routes/commentRoutes');
const searchRoutes = require('./routes/searchRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

const app = express();

// Trust reverse proxy (Vercel / Render)
app.set('trust proxy', 1);

// Production security headers (allow CDN assets on /feedback and external post images)
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

// Parse comma-separated allowed origins from CLIENT_URL
const normalizeOrigin = (url) => (url || '').trim().replace(/\/+$/, '');
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without Origin header (health checks, curl, same-origin /feedback page)
      if (!origin) {
        return callback(null, true);
      }

      const cleanOrigin = normalizeOrigin(origin);
      if (allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }

      console.warn(
        `[CORS] Blocked origin: "${origin}". Add this URL to CLIENT_URL (currently configured: "${process.env.CLIENT_URL || 'none'}").`
      );
      return callback(new ApiError(`CORS policy blocked origin: ${origin}`, 403));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Serve standalone vanilla HTML/JS feedback page at /feedback
const localStaticDir = path.join(__dirname, 'static');
const rootStaticDir = path.join(__dirname, '../static');
const staticDir = fs.existsSync(localStaticDir) ? localStaticDir : rootStaticDir;

app.use('/feedback', express.static(staticDir));
app.get('/feedback', (req, res) => {
  res.sendFile(path.join(staticDir, 'index.html'));
});

// Health check endpoint (responds immediately without waiting on DB)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    time: new Date().toISOString(),
  });
});

// Ensure MongoDB Atlas connection is ready before handling data routes (serverless-safe)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB({ exitOnError: false });
    return next();
  } catch (error) {
    return next(new ApiError(`Database connection failed: ${error.message}`, 500));
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/feedback', feedbackRoutes);

// 404 & central error handlers
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  const PORT = process.env.PORT;
  if (!PORT) {
    console.error('PORT environment variable is not set.');
    process.exit(1);
  }
  connectDB({ exitOnError: true }).then(() => {
    app.listen(PORT, () => {
      console.log(`Threadly server listening on port ${PORT}`);
    });
  });
}

module.exports = app;
