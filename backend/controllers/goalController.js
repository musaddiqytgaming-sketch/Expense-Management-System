const goalModel = require('../models/goalModel');
const transectionModel = require('../models/expenseModel');
const {
  calculateSummary,
  calculateAverageMonthlySaving,
  getCurrentMonthStart,
  roundMoney,
} = require('../utils/finance');

const addGoal = async (req, res) => {
  try {
    const { userid, title, targetAmount } = req.body;

    const transactions = await transectionModel.find({
      userid,
      date: { $gte: getCurrentMonthStart() },
    });

    const { balance: monthlySavings } = calculateSummary(transactions);
    const emergencyFund = roundMoney(monthlySavings * 0.2);
    const goalBudget = roundMoney(monthlySavings * 0.5);
    const futureSavings = roundMoney(monthlySavings * 0.3);

    const goal = new goalModel({
      userid,
      title,
      targetAmount,
      monthlyContribution: goalBudget,
      emergencyProtected: emergencyFund,
      futureSavings,
      progress: 0,
      status: 'Active',
    });

    await goal.save();

    res.status(201).json({
      success: true,
      goal,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getGoals = async (req, res) => {
  try {
    const goals = await goalModel.find({
      userid: req.body.userid,
    });

    const transactions = await transectionModel.find({
      userid: req.body.userid,
    });

    const monthlySavings = calculateAverageMonthlySaving(transactions);

    const updatedGoals = goals.map((goal) => ({
      ...goal._doc,
      monthlyContribution: roundMoney(monthlySavings * 0.5),
    }));

    res.status(200).json(updatedGoals);
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: 'Failed To Fetch Goals',
      error,
    });
  }
};

const updateGoal = async (req, res) => {
  try {
    await goalModel.findByIdAndUpdate(req.params.id, req.body);

    res.status(200).send({
      success: true,
      message: 'Goal Updated Successfully',
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: 'Failed To Update Goal',
      error,
    });
  }
};

const deleteGoal = async (req, res) => {
  try {
    await goalModel.findByIdAndDelete(req.params.id);

    res.status(200).send({
      success: true,
      message: 'Goal Deleted Successfully',
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: 'Failed To Delete Goal',
      error,
    });
  }
};

module.exports = {
  addGoal,
  getGoals,
  updateGoal,
  deleteGoal,
};
