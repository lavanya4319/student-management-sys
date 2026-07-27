const express = require("express");
const router = express.Router();
const { createTables, seedData, seedFees } = require("../controllers/setupController");

router.post("/", createTables);
router.post("/seed", seedData);
router.post("/seed-fees", seedFees);

module.exports = router;
