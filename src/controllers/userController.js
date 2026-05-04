const User = require("../models/User");

const getProfilePage = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("name email bio");
    if (!user) {
      return res.status(404).render("error", { message: "User not found" });
    }

    return res.render("profile", {
      user,
      error: null,
      success: null,
    });
  } catch (error) {
    return res.status(500).render("error", { message: "Could not load profile" });
  }
};

const updateBio = async (req, res) => {
  try {
    const { bio } = req.body;

    await User.findByIdAndUpdate(req.user.id, { bio: bio || "" });

    const user = await User.findById(req.user.id).select("name email bio");

    return res.render("profile", {
      user,
      error: null,
      success: "Bio updated successfully",
    });
  } catch (error) {
    return res.status(500).render("error", { message: "Could not update bio" });
  }
};

module.exports = { getProfilePage, updateBio };
