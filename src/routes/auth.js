const express = require("express");
const {
  renderRegisterPage,
  renderLoginPage,
  registerUser,
  loginUser,
  logoutUser,
} = require("../controllers/authController");

const router = express.Router();

router.get("/register", renderRegisterPage);
router.post("/api/auth/register", registerUser);
router.post("/register", registerUser);

router.get("/login", renderLoginPage);
router.post("/api/auth/login", loginUser);
router.post("/login", loginUser);

router.post("/logout", logoutUser);

module.exports = router;
