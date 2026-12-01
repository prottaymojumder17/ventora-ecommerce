const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

dotenv.config();

const app = express();

// ========== Body Parser Middlewares ==========
app.use(express.json({ limit: '4.5mb' }));
app.use(express.urlencoded({ limit: '4.5mb', extended: true }));

// ========== Security Middlewares ==========
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// ========== CORS Configuration ==========
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'https://ventora-backend.vercel.app',
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL
]
  .filter(Boolean)
  .map(url => url.replace(/\/+$/, ''));

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    const cleanOrigin = origin.replace(/\/+$/, '');

    const isAllowed =
      allowedOrigins.includes(cleanOrigin) ||
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(cleanOrigin);

    if (isAllowed) {
      return callback(null, true);
    }

    return callback(new Error(`Not allowed by CORS: ${origin}`));
  },

  credentials: true,

  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Cache-Control'
  ]
};

app.use(cors(corsOptions));

// ========== MongoDB Connection Middleware ==========
let dbPromise = null;

const ensureDBConnection = async () => {
  if (!dbPromise) {
    dbPromise = Promise.resolve(connectDB()).catch(err => {
      dbPromise = null;
      throw err;
    });
  }

  try {
    return await dbPromise;
  } catch (err) {
    dbPromise = null;
    throw err;
  }
};

app.use(async (req, res, next) => {
  try {
    await ensureDBConnection();
    next();
  } catch (err) {
    console.error('Database connection failed:', err?.message || err);

    res.status(503).json({
      success: false,
      message: 'Database connection unavailable. Please try again.'
    });
  }
});

// ========== Rate Limiting ==========
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 2000,
  standardHeaders: true,
  legacyHeaders: false,

  skip: req =>
    process.env.NODE_ENV === 'development' || req.originalUrl === '/api/health',

  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  }
});

app.use('/api', limiter);

// ========== Logging ==========
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ========== Health Check Routes ==========
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Ventora API Server is running on Vercel'
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Ventora API Server is running'
  });
});

// ========== API Routes ==========
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const couponRoutes = require('./routes/couponRoutes');
const cartRoutes = require('./routes/cartRoutes');
const { subscribeNewsletter } = require('./controllers/newsletterController');

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/cart', cartRoutes);
app.post('/api/newsletter', subscribeNewsletter);

// ========== 404 Handler ==========
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
});

// ========== Global Error Handler ==========
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large' || err.name === 'PayloadTooLargeError') {
    return res.status(413).json({
      success: false,
      message:
        'Uploaded image payload is too large. Please select fewer or smaller images.'
    });
  }

  console.error('Server Error:', err.stack || err);

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// ========== Start Server (Local Only) ==========
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// ========== Process Error Handling ==========
process.on('unhandledRejection', err => {
  console.error('Unhandled Rejection:', err?.message || err);
});

process.on('uncaughtException', err => {
  console.error('Uncaught Exception:', err?.message || err);
});

module.exports = app;
