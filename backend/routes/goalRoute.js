const express = require("express");
const router = express.Router();

const {
    addGoal,
    getGoals
} = require("../controllers/goalController");

router.post("/add-goal", addGoal);

router.post("/get-goals", getGoals);

module.exports = router;