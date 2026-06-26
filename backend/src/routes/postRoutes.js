const express = require('express');
const { body } = require('express-validator');
const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const { nestedRouter: commentNestedRouter } = require('./commentRoutes');

const router = express.Router();

// Nested route: /api/posts/:postId/comments
router.use('/:postId/comments', commentNestedRouter);

router.get('/', getPosts);
router.get('/:id', getPostById);

router.post(
  '/',
  protect,
  [
    body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }),
    body('content').trim().notEmpty().withMessage('Content is required'),
  ],
  createPost
);

router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);

module.exports = router;
