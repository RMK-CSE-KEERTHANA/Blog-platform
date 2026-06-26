const { validationResult } = require('express-validator');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// @route GET /api/posts  (supports ?page=&limit=&search=&tag=&author=)
const getPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }
    if (req.query.tag) {
      filter.tags = req.query.tag;
    }
    if (req.query.author) {
      filter.author = req.query.author;
    }

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author', 'username email')
        .populate('commentCount')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments(filter),
    ]);

    res.status(200).json({
      posts,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit) || 1,
        limit,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/posts/:id
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username email bio')
      .populate('commentCount');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.status(200).json({ post });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/posts  (protected)
const createPost = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { title, content, tags, coverImage } = req.body;
    const excerpt = content.substring(0, 200);

    const post = await Post.create({
      title,
      content,
      excerpt,
      tags: tags || [],
      coverImage: coverImage || '',
      author: req.user._id,
    });

    const populatedPost = await Post.findById(post._id).populate('author', 'username email');

    res.status(201).json({ post: populatedPost });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/posts/:id  (protected, owner only)
const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this post' });
    }

    const { title, content, tags, coverImage } = req.body;

    if (title) post.title = title;
    if (content) {
      post.content = content;
      post.excerpt = content.substring(0, 200);
    }
    if (tags) post.tags = tags;
    if (coverImage !== undefined) post.coverImage = coverImage;

    await post.save();
    const populatedPost = await Post.findById(post._id).populate('author', 'username email');

    res.status(200).json({ post: populatedPost });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/posts/:id  (protected, owner only)
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    res.status(200).json({ message: 'Post deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPosts, getPostById, createPost, updatePost, deletePost };
