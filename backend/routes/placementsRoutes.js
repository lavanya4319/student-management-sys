const express = require('express');
const router = express.Router();
const { getPlacements, createPlacement } = require('../controllers/placementsController');

router.get('/', getPlacements);
router.post('/', createPlacement);

module.exports = router;
