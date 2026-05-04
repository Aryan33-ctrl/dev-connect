const express = require("express");
const { getProfilePage, updateBio } = require("../controllers/userController");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

router.get("/profile", requireAuth, getProfilePage);
router.post("/profile/bio", requireAuth, updateBio);

module.exports = router;
