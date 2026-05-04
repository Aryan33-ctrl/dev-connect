const express = require("express");
const {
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
} = require("../controllers/postController");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

router.get("/dashboard", requireAuth, getDashboardPage);
router.get("/posts/new", requireAuth, getCreatePostPage);
router.get("/posts/:id", requireAuth, getSinglePostPage);

router.post("/posts", requireAuth, createPostWeb);
router.put("/posts/:id", requireAuth, updatePostWeb);
router.delete("/posts/:id", requireAuth, deletePostWeb);
router.post("/posts/:id/like", requireAuth, toggleLikeWeb);
router.post("/posts/:id/comments", requireAuth, addCommentWeb);
router.delete("/posts/:id/comments/:commentId", requireAuth, deleteCommentWeb);

router.get("/api/posts", requireAuth, getAllPosts);
router.post("/api/posts", requireAuth, createPost);
router.put("/api/posts/:id", requireAuth, updatePost);
router.delete("/api/posts/:id", requireAuth, deletePost);
router.post("/api/posts/:id/like", requireAuth, toggleLike);
router.post("/api/posts/:id/comments", requireAuth, addComment);
router.delete("/api/posts/:id/comments/:commentId", requireAuth, deleteComment);

module.exports = router;
