const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },

    price: {
      type: Number,
    },

    image: {
      type: String,
    },
    public_id: {
      type: String,
    },
    color: {
      type: Array,
    },
    size: {
      type: Array,
    },
    isDelete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const productModel = mongoose.model("dashboard", productSchema);

module.exports = productModel;
