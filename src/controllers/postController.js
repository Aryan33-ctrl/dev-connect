const Post = require("../models/Post");

const getPostWithRelations = (postId) =>
  Post.findById(postId)
    .populate("author", "name")
    .populate("comments.user", "name");

const ensureSocialFields = (post) => {
  if (!post.likes) {
    post.likes = [];
  }
  if (!post.comments) {
    post.comments = [];
  }
};

const hasUserLiked = (post, userId) => (post.likes || []).some((like) => like.toString() === userId);

const getDashboardPage = async (req, res) => {
  try {
    const posts = await Post.find().populate("author", "name").sort({ createdAt: -1 });
    return res.render("dashboard", { posts });
  } catch (error) {
    return res.status(500).render("error", { message: "Could not load dashboard" });
  }
};

const getCreatePostPage = (req, res) => {
  return res.render("create-post", { error: null });
};

const getSinglePostPage = async (req, res) => {
  try {
    const post = await getPostWithRelations(req.params.id);
    if (!post) {
      return res.status(404).render("error", { message: "Post not found" });
    }
    ensureSocialFields(post);

    const isOwner = post.author._id.toString() === req.user.id;
    const likedByCurrentUser = hasUserLiked(post, req.user.id);
    return res.render("post", { post, isOwner, likedByCurrentUser, error: null });
  } catch (error) {
    return res.status(500).render("error", { message: "Could not load post" });
  }
};

const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find().populate("author", "name email").sort({ createdAt: -1 });
    return res.status(200).json(posts);
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch posts" });
  }
};

const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const newPost = await Post.create({
      title,
      content,
      author: req.user.id,
    });

    return res.status(201).json(newPost);
  } catch (error) {
    return res.status(500).json({ message: "Could not create post" });
  }
};

const createPostWeb = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).render("create-post", { error: "Title and content are required" });
    }

    await Post.create({
      title,
      content,
      author: req.user.id,
    });

    return res.redirect("/dashboard");
  } catch (error) {
    return res.status(500).render("error", { message: "Could not create post" });
  }
};

const updatePost = async (req, res) => {
  try {
    const { title, content } = req.body;
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own posts" });
    }

    post.title = title || post.title;
    post.content = content || post.content;
    await post.save();

    return res.status(200).json(post);
  } catch (error) {
    return res.status(500).json({ message: "Could not update post" });
  }
};

const updatePostWeb = async (req, res) => {
  try {
    const { title, content } = req.body;
    const post = await Post.findById(req.params.id).populate("author", "name");

    if (!post) {
      return res.status(404).render("error", { message: "Post not found" });
    }

    if (post.author._id.toString() !== req.user.id) {
      return res.status(403).render("error", { message: "You can only edit your own posts" });
    }

    post.title = title || post.title;
    post.content = content || post.content;
    await post.save();

    return res.redirect(`/posts/${post._id.toString()}`);
  } catch (error) {
    return res.status(500).render("error", { message: "Could not update post" });
  }
};

const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    await Post.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Could not delete post" });
  }
};

const deletePostWeb = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).render("error", { message: "Post not found" });
    }

    if (post.author.toString() !== req.user.id) {
      return res.status(403).render("error", { message: "You can only delete your own posts" });
    }

    await Post.findByIdAndDelete(req.params.id);
    return res.redirect("/dashboard");
  } catch (error) {
    return res.status(500).render("error", { message: "Could not delete post" });
  }
};

const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    ensureSocialFields(post);

    const alreadyLiked = hasUserLiked(post, req.user.id);

    if (alreadyLiked) {
      post.likes = post.likes.filter((like) => like.toString() !== req.user.id);
    } else {
      post.likes.push(req.user.id);
    }

    await post.save();
    return res.status(200).json({
      message: alreadyLiked ? "Post unliked" : "Post liked",
      likesCount: post.likes.length,
      likedByCurrentUser: !alreadyLiked,
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not update like" });
  }
};

const toggleLikeWeb = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).render("error", { message: "Post not found" });
    }
    ensureSocialFields(post);

    const alreadyLiked = hasUserLiked(post, req.user.id);

    if (alreadyLiked) {
      post.likes = post.likes.filter((like) => like.toString() !== req.user.id);
    } else {
      post.likes.push(req.user.id);
    }

    await post.save();
    return res.redirect(`/posts/${post._id.toString()}`);
  } catch (error) {
    return res.status(500).render("error", { message: "Could not update like" });
  }
};

const addComment = async (req, res) => {
  try {
    const text = String(req.body.text || "").trim();
    if (!text) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    ensureSocialFields(post);

    post.comments.push({ user: req.user.id, text });
    await post.save();

    return res.status(201).json({ message: "Comment added" });
  } catch (error) {
    return res.status(500).json({ message: "Could not add comment" });
  }
};

const addCommentWeb = async (req, res) => {
  try {
    const text = String(req.body.text || "").trim();
    if (!text) {
      const post = await getPostWithRelations(req.params.id);
      if (!post) {
        return res.status(404).render("error", { message: "Post not found" });
      }
      const isOwner = post.author._id.toString() === req.user.id;
      const likedByCurrentUser = hasUserLiked(post, req.user.id);
      return res
        .status(400)
        .render("post", { post, isOwner, likedByCurrentUser, error: "Comment text is required" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).render("error", { message: "Post not found" });
    }
    ensureSocialFields(post);

    post.comments.push({ user: req.user.id, text });
    await post.save();

    return res.redirect(`/posts/${post._id.toString()}`);
  } catch (error) {
    return res.status(500).render("error", { message: "Could not add comment" });
  }
};

const deleteComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    ensureSocialFields(post);

    const comment = post.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const isPostOwner = post.author.toString() === req.user.id;
    const isCommentOwner = comment.user.toString() === req.user.id;
    if (!isPostOwner && !isCommentOwner) {
      return res.status(403).json({ message: "Not allowed to delete this comment" });
    }

    post.comments.pull(req.params.commentId);
    await post.save();

    return res.status(200).json({ message: "Comment deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Could not delete comment" });
  }
};

const deleteCommentWeb = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).render("error", { message: "Post not found" });
    }
    ensureSocialFields(post);

    const comment = post.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).render("error", { message: "Comment not found" });
    }

    const isPostOwner = post.author.toString() === req.user.id;
    const isCommentOwner = comment.user.toString() === req.user.id;
    if (!isPostOwner && !isCommentOwner) {
      return res.status(403).render("error", { message: "Not allowed to delete this comment" });
    }

    post.comments.pull(req.params.commentId);
    await post.save();

    return res.redirect(`/posts/${post._id.toString()}`);
  } catch (error) {
    return res.status(500).render("error", { message: "Could not delete comment" });
  }
};

module.exports = {
  getDashboardPage,
  getCreatePostPage,
  getSinglePostPage,
  getAllPosts,
  createPost,
  createPostWeb,
  updatePost,
  updatePostWeb,
  deletePost,
  deletePostWeb,
  toggleLike,
  toggleLikeWeb,
  addComment,
  addCommentWeb,
  deleteComment,
  deleteCommentWeb,
};
