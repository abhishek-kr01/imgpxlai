const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const mongoose = require('mongoose');
const errorHandler = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');
const { verifyCsrfOrigin } = require('./middleware/csrf.middleware');
const authRoutes = require('./routes/auth.routes');
const imageRoutes = require('./routes/image.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const creditsRoutes = require('./routes/credits.routes');
const toolsRoutes = require('./routes/tools.routes');
const usersRoutes = require('./routes/users.routes');
const paymentsRoutes = require('./routes/payments.routes');
const webhooksRoutes = require('./routes/webhooks.routes');

const app = express();
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
// Razorpay webhook requires raw body for HMAC signature verification
app.use('/api/v1/webhooks', express.raw({ type: 'application/json' }), webhooksRoutes);

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/v1', apiLimiter);
app.use('/api/v1', verifyCsrfOrigin);

app.get('/api/v1/health', (req, res) => {
  const dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({
    success: true,
    message: 'imgpxlai API is healthy',
    data: {
      status: 'ok',
      db: dbState,
      timestamp: new Date().toISOString(),
    },
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/images', imageRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/credits', creditsRoutes);
app.use('/api/v1/tools', toolsRoutes);
app.use('/api/v1/users', usersRoutes);
app.use('/api/v1/payments', paymentsRoutes);

app.use((req, res, next) => {
  next(new ApiError(404, 'NOT_FOUND', `Route ${req.originalUrl} not found`));
});

app.use(errorHandler);

module.exports = app;
