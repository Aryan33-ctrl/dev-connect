const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const signToken = (user) => {
  const jwtSecret = process.env.JWT_SECRET || "devconnect_secret_key";
  return jwt.sign(
    { id: user._id.toString(), name: user.name, email: user.email },
    jwtSecret,
    { expiresIn: "1d" }
  );
};

const setAuthCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    maxAge: 24 * 60 * 60 * 1000,
  });
};

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const renderRegisterPage = (req, res) => {
  if (req.user) {
    return res.redirect("/dashboard");
  }
  return res.render("register", { error: null });
};

const renderLoginPage = (req, res) => {
  if (req.user) {
    return res.redirect("/dashboard");
  }
  return res.render("login", { error: null });
};

const registerUser = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const isApi = req.path.startsWith("/api/") || req.originalUrl.startsWith("/api/");

    if (!name || !email || !password) {
      if (isApi) {
        return res.status(400).json({ message: "All fields are required" });
      }
      return res.status(400).render("register", { error: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (isApi) {
        return res.status(400).json({ message: "Email already exists" });
      }
      return res.status(400).render("register", { error: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });

    const token = signToken(user);
    setAuthCookie(res, token);

    if (isApi) {
      return res.status(201).json({
        message: "User registered successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      });
    }

    return res.redirect("/dashboard");
  } catch (error) {
    const isApi = req.path.startsWith("/api/") || req.originalUrl.startsWith("/api/");
    if (error && error.code === 11000) {
      if (isApi) {
        return res.status(400).json({ message: "Email already exists" });
      }
      return res.status(400).render("register", { error: "Email already exists" });
    }
    if (isApi) {
      return res.status(500).json({ message: "Server error while registering" });
    }
    return res.status(500).render("register", { error: "Server error while registering" });
  }
};

const loginUser = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const isApi = req.path.startsWith("/api/") || req.originalUrl.startsWith("/api/");

    if (!email || !password) {
      if (isApi) {
        return res.status(400).json({ message: "Email and password are required" });
      }
      return res.status(400).render("login", { error: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      if (isApi) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      return res.status(401).render("login", { error: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      if (isApi) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      return res.status(401).render("login", { error: "Invalid credentials" });
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    if (isApi) {
      return res.status(200).json({
        message: "Login successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      });
    }

    return res.redirect("/dashboard");
  } catch (error) {
    const isApi = req.path.startsWith("/api/") || req.originalUrl.startsWith("/api/");
    if (isApi) {
      return res.status(500).json({ message: "Server error while logging in" });
    }
    return res.status(500).render("login", { error: "Server error while logging in" });
  }
};

const logoutUser = (req, res) => {
  res.clearCookie("token");
  return res.redirect("/login");
};

module.exports = {
  renderRegisterPage,
  renderLoginPage,
  registerUser,
  loginUser,
  logoutUser,
};
