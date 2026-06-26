const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const { standaloneRouter: commentStandaloneRouter } = require('./routes/commentRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

// Middleware
// CORS: in local development we allow any origin so the plain HTML/JS
// frontend works whether it's opened via file://, a static server, or
// the Vite dev server, on any port. For production, set CLIENT_ORIGIN
// to a specific origin and replace this with a strict allow-list.
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Blog Platform API is running' });
});

// Serve the plain HTML/CSS/JS frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentStandaloneRouter);

// 404 for unknown API routes, otherwise fall back to index.html (for direct deep-link refreshes)
app.use('/api', notFound);
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.use(errorHandler);

module.exports = app;
