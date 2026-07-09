const express = require("express");
const router = express.Router();

const {
    getSmartFinance
} = require("../controllers/smartFinanceCtrl");

router.post("/calculate", getSmartFinance);

module.exports = router;