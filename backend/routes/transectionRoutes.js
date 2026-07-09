const express = require('express');

const {
  addTransection,
  getAllTransection,
  deleteTransection,
  editTransection,
} = require('../controllers/transectionCtrl');

const router = express.Router();

router.post('/add-transection', addTransection);

router.post('/get-transection', getAllTransection);

router.delete('/delete-transection/:id', deleteTransection);

router.put('/edit-transection/:id', editTransection);

module.exports = router;