const productModel = require("../model/productModel");
const fileCleaner = require("../utils/error");
const httpCodes = require("../utils/httpCodes");
const cloudinary = require("../config/cloudinary");
const path = require("path");

class productController {
  async createProduct(req, res) {
    try {
      const { name, description, price, color, size } = req.body;

      if (!name || !description || !price || !color || !size) {
        await fileCleaner(req.file);
        return res.status(httpCodes.bad_request).json({
          success: false,
          message: "All fields required",
        });
      }

      const dataObj = new productModel({
        name,
        description,
        price,
        color,
        size,
      });

      if (req.file) {
        dataObj.image = req.file.path;
        dataObj.public_id = req.file.filename;
      }

      const result = await dataObj.save();

      return res.status(httpCodes.created).json({
        success: true,
        message: "Product created successfully",
        data: result,
      });
    } catch (error) {
      return res.status(httpCodes.bad_gateway).json({
        success: false,
        message: error.message,
      });
    }
  }

  async readData(req, res) {
    try {
      const data = await productModel.find({ isDelete: false });

      if (!data) {
        return res.status(httpCodes.bad_request).json({
          success: false,
          message: "No data stored",
        });
      }
      return res.status(httpCodes.ok).json({
        success: true,
        message: "All product list",
        totalProducts: data.length,
        data: data,
      });
    } catch (error) {
      return res.status(httpCodes.bad_gateway).json({
        success: false,
        message: error.message,
      });
    }
  }
  async singleProduct(req, res) {
    try {
      const id = req.params.id;

      const data = await productModel.findById(id);
      if (!data) {
        return res.status(httpCodes.bad_request).json({
          success: false,
          message: "Invalid ID",
        });
      }

      return res.status(httpCodes.ok).json({
        success: true,
        message: "Product Details",
        data: data,
      });
    } catch (error) {
      return res.status(httpCodes.bad_gateway).json({
        success: false,
        message: error.message,
      });
    }
  }

  async updateProduct(req, res) {
    try {
      const id = req.params.id;
      const productData = req.body;
      const data = await productModel.findById(id);

      if (!data) {
        await fileCleaner(req.file);
        return res.status(httpCodes.bad_request).json({
          success: false,
          message: "Invalid Product ID",
        });
      }

      if (req.file) {
        if (data.public_id) {
          await cloudinary.uploader.destroy(data.public_id);
        }
        productData.image = req.file.path;
        productData.public_id = req.file.filename;
      }

      const updateProduct = await productModel.findByIdAndUpdate(
        id,
        productData,
        {
          new: true,
        },
      );

      return res.status(httpCodes.ok).json({
        success: true,
        message: "Product Updated Successfully",
        data: updateProduct,
      });
    } catch (error) {
      return res.status(httpCodes.bad_gateway).json({
        success: false,
        message: error.message,
      });
    }
  }
  async softDelete(req, res) {
    try {
      const id = req.params.id;
      const data = await productModel.findById(id);

      if (!data) {
        return res.status(httpCodes.bad_request).json({
          success: false,
          message: "Invalid ID",
        });
      }

      const softDeleteProduct = await productModel.findByIdAndUpdate(
        id,
        {
          isDelete: true,
        },
        {
          new: true,
        },
      );

      return res.status(httpCodes.ok).json({
        success: true,
        message: "Product Soft Deleted",
      });
    } catch (error) {
      return res.status(httpCodes.bad_gateway).json({
        success: false,
        message: error.message,
      });
    }
  }

  async showDeleted(req, res) {
    try {
      const data = await productModel.find({ isDelete: true });
      if (!data) {
        return res.status(httpCodes.bad_request).json({
          success: false,
          message: "No data stored",
        });
      }
      return res.status(httpCodes.ok).json({
        success: true,
        message: "All product list",
        totalProducts: data.length,
        data: data,
      });
    } catch (error) {
      return res.status(httpCodes.bad_gateway).json({
        success: false,
        message: error.message,
      });
    }
  }

  async recover(req, res) {
    try {
      const id = req.params.id;
      const data = await productModel.findById(id);

      if (!data) {
        return res.status(httpCodes.bad_request).json({
          success: false,
          message: "Invalid ID",
        });
      }

      const softDeleteProduct = await productModel.findByIdAndUpdate(
        id,
        {
          isDelete: false,
        },
        {
          new: true,
        },
      );

      return res.status(httpCodes.ok).json({
        success: true,
        message: "Product recovered",
      });
    } catch (error) {
      return res.status(httpCodes.bad_gateway).json({
        success: false,
        message: error.message,
      });
    }
  }

  async hardDelete(req, res) {
    try {
      const id = req.params.id;
      const data = await productModel.findById(id);
      if (!data) {
        return res.status(httpCodes.bad_request).json({
          success: false,
          message: "Invalid ID",
        });
      }
      if (data.public_id) {
        await cloudinary.uploader.destroy(data.public_id);
      }
      const deleteProduct = await productModel.findByIdAndDelete(id);

      return res.status(httpCodes.ok).json({
        success: true,
        message: "Product Deleted permanently",
      });
    } catch (error) {
      return res.status(httpCodes.bad_gateway).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = new productController();
