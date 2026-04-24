const { JsonWebTokenError } = require("jsonwebtoken");
const userModel = require("../model/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
const cloudinary = require("../config/cloudinary");
const fileCleaner = require("../utils/error");
const httpCodes = require("../utils/httpCodes");

class userController {
  async register(req, res) {
    try {
      const { name, email, password } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: "All fields required",
        });
      }

      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

      if (!passwordRegex.test(password)) {
        await fileCleaner(req.file);
        return res.status(400).json({
          success: false,
          message:
            "Password must be at least 8 characters and include uppercase, lowercase, number and special character",
        });
      }

      const existingUser = await userModel.findOne({ email });
      if (existingUser) {
        await fileCleaner(req.file);
        return res.status(400).json({
          success: false,
          message: "User already exist",
        });
      }

      const salt = await bcrypt.genSalt(10);
      const hashPassword = await bcrypt.hash(password, salt);

      const userData = new userModel({
        name,
        email,
        password: hashPassword,
      });

      if (req.file) {
        userData.profileImage = req.file.path;
        userData.public_id = req.file.filename;
      }

      const result = await userData.save();
      return res.status(201).json({
        success: true,
        message: "User Register Successfully",
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  async login(req, res) {
    try {
      const { email, password } = req.body;

      const user = await userModel.findOne({ email });

      if (!user) {
        return res.status(400).json({
          success: false,
          message: "Invalid Email Address",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: "Invalid password",
        });
      }

      const token = jwt.sign(
        {
          id: user._id,
          name: user.name,
          email: user.email,
          password: user.password,
          profileImg: user.profileImage,
        },
        process.env.JWT_SECRET_TOKEN,
        { expiresIn: "1d" },
      );

      return res.status(200).json({
        success: true,
        message: "User Login Successfully",
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          password: user.password,
        },
        token: token,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  async profile(req, res) {
    try {
      const data = req.user;
      if (!data) {
        return res.status(httpCodes.bad_request).json({
          success: false,
          message: "No data found",
        });
      }

      return res.status(httpCodes.ok).json({
        success: true,
        message: "profile data",
        data: data,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async updateProfile(req, res) {
    try {
      const id = req.params.id;
      const profileData = req.body;
      const data = await userModel.findById(id);
      if (!data) {
        return res.status(httpCodes.bad_request).json({
          success: false,
          message: "Invalid ID'",
        });
      }

      if (req.file) {
        if (data.public_id) {
          await cloudinary.uploader.destroy(data.public_id);
        }
        profileData.profileImage = req.file.path;
        profileData.public_id = req.file.filename;
      }

      const updateProfile = await userModel.findByIdAndUpdate(id, profileData, {
        new: true,
      });

      return res.status(httpCodes.ok).json({
        success: true,
        message: "Profile Update Successfully",
        data: updateProfile,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = new userController();
