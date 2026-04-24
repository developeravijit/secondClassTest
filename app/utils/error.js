const cloudinary = require("../config/cloudinary");

const fileCleaner = async (file) => {
  if (file?.filename) {
    try {
      await cloudinary.uploader.destroy(file.filename);
    } catch (error) {
      console.log(error.message);
    }
  }
};

module.exports = fileCleaner;
