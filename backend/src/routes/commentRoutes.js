const express = require('express');
const { body } = require('express-validator');
const {
  getComments,
  createComment,
  updateComment,
  deleteComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

// Nested router: mounted at /api/posts/:postId/comments
// mergeParams lets us read :postId from the parent route
const nestedRouter = express.Router({ mergeParams: true });

nestedRouter.get('/', getComments);

nestedRouter.post(
  '/',
  protect,
  [body('content').trim().notEmpty().withMessage('Comment content is required')],
  createComment
);

// Standalone router: mounted at /api/comments (operate on a comment by its own id)
const standaloneRouter = express.Router();

standaloneRouter.put('/:id', protect, updateComment);
standaloneRouter.delete('/:id', protect, deleteComment);

module.exports = { nestedRouter, standaloneRouter };
