require("dotenv").config();
const express = require("express");
const cors = require("cors");
const DbConnect = require("./app/config/db");
const router = require("./app/routes");

const app = express();

DbConnect();

// Define Cross engine origin
app.use(cors());

// Json Config
app.use(express.json());

// Define Routes
app.use(router);

const PORT = process.env.PORT || 4500;

app.listen(PORT, () => {
  console.log(`Port is running on ${PORT}`);
});
