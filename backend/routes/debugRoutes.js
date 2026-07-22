const express = require('express');
const router = express.Router();
const { getStudentsColumns } = require('../controllers/debugController');

router.get('/students-columns', getStudentsColumns);

module.exports = router;
