require("dotenv").config();
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const FILE_TYPE = ["png", "jpeg", "jpg"];

const cloudStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: process.env.CLOUD_FOLDER_NAME,
    allowed_formats: FILE_TYPE,

    public_id: (req, file) => {
      const originalName = file.originalname.split(".")[0];
      const uniqueName = originalName.replace(/\s+/g, "_") + "_" + Date.now();
      return uniqueName;
    },
  },
});

const uploadImg = multer({
  storage: cloudStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
});

module.exports = uploadImg;
