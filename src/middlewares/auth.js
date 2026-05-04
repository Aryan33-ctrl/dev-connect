const jwt = require("jsonwebtoken");

const getTokenFromCookies = (req) => req.cookies && req.cookies.token;

const verifyToken = (token) => {
  const jwtSecret = process.env.JWT_SECRET || "devconnect_secret_key";
  return jwt.verify(token, jwtSecret);
};

const requireAuth = (req, res, next) => {
  try {
    const token = getTokenFromCookies(req);
    if (!token) {
      if (req.path.startsWith("/api/")) {
        return res.status(401).json({ message: "Authentication required" });
      }
      return res.redirect("/login");
    }

    const payload = verifyToken(token);
    req.user = {
      id: payload.id,
      name: payload.name,
      email: payload.email,
    };

    return next();
  } catch (error) {
    if (req.path.startsWith("/api/")) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    return res.redirect("/login");
  }
};

const attachUserIfLoggedIn = (req, res, next) => {
  const token = getTokenFromCookies(req);
  if (!token) {
    res.locals.currentUser = null;
    return next();
  }

  try {
    const payload = verifyToken(token);
    req.user = {
      id: payload.id,
      name: payload.name,
      email: payload.email,
    };
    res.locals.currentUser = req.user;
  } catch (error) {
    res.clearCookie("token");
    res.locals.currentUser = null;
  }

  return next();
};

module.exports = { requireAuth, attachUserIfLoggedIn };
