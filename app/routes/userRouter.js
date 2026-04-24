const express = require("express");
const AuthCheck = require("../middleware/verify");
const uploadImg = require("../middleware/imageUpload");
const userController = require("../controller/userController");

const userRoute = express.Router();

userRoute.post(
  "/register",
  uploadImg.single("profileImage"),
  userController.register,
);
userRoute.post("/login", userController.login);
userRoute.get("/profile", AuthCheck, userController.profile);
userRoute.put(
  "/profile/update/:id",
  uploadImg.single("profileImage"),
  userController.updateProfile,
);

module.exports = userRoute;
