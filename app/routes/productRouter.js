const express = require("express");
const AuthCheck = require("../middleware/verify");
const uploadImg = require("../middleware/imageUpload");
const productController = require("../controller/productController");
const router = require(".");

const productRoute = express.Router();

productRoute.post(
  "/products/create",
  AuthCheck,
  uploadImg.single("image"),
  productController.createProduct,
);
productRoute.get("/products/all", productController.readData);
productRoute.get("/products/single/:id", productController.singleProduct);
productRoute.put(
  "/products/update/:id",
  uploadImg.single("image"),
  productController.updateProduct,
);

productRoute.delete("/products/delete/:id", productController.softDelete);
productRoute.get("/products/delete/show", productController.showDeleted);
productRoute.patch("/products/restore/:id", productController.recover);
productRoute.delete("/products/force/delete/:id", productController.hardDelete);

module.exports = productRoute;
