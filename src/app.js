const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const authRoutes = require('./routes/authRoutes');
const ruteRoutes = require('./routes/ruteRoutes');
const jadwalRoutes = require('./routes/jadwalRoutes');
const pesananRoutes = require('./routes/pesananRoutes');
const userRoutes = require('./routes/userRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TiketKu REST API is running',
    docs: '/api-docs',
    version: '1.0.0'
  });
});

// Swagger UI (CDN assets agar aman di Vercel Serverless)
const swaggerOptions = {
  customCssUrl: 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css',
  customJs: [
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.min.js'
  ],
  customSiteTitle: 'TiketKu API Docs'
};
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

// Routes
app.use('/auth', authRoutes);
app.use('/rute', ruteRoutes);
app.use('/jadwal', jadwalRoutes);
app.use('/pesanan', pesananRoutes);
app.use('/users', userRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`
  });
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
