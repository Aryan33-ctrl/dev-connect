const path = require("path");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const methodOverride = require("method-override");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const postRoutes = require("./routes/posts");
const { attachUserIfLoggedIn } = require("./middlewares/auth");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());
app.use(cookieParser());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));
app.use(attachUserIfLoggedIn);

app.get("/", (req, res) => {
    if (req.user) {
        return res.redirect("/dashboard");
    }
    return res.redirect("/login");
});

app.use(authRoutes);
app.use(userRoutes);
app.use(postRoutes);

app.use((err, req, res, next) => {
    console.error(err);
    if (req.path.startsWith("/api/")) {
        return res.status(500).json({ message: "Internal server error" });
    }
    return res.status(500).render("error", { message: "Something went wrong" });
});

module.exports = app;
