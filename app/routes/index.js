const express = require("express");
const userRoute = require("./userRouter");
const productRoute = require("./productRouter");

const router = express.Router();

// User Router
router.use("/api", userRoute);

// Product Router
router.use("/api", productRoute);

module.exports = router;
