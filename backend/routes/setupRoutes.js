const express = require("express");
const router = express.Router();
const { createTables, seedData } = require("../controllers/setupController");

router.post("/", createTables);
router.post("/seed", seedData);

module.exports = router;
