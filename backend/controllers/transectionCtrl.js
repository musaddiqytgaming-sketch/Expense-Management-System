const transectionModel = require('../models/expenseModel');
const moment = require('moment');
const { normalizeTransactionInput } = require('../utils/finance');
const getAllTransection = async (req, res) => {
  try {
    const { frequency, userid, startDate, endDate } = req.body;

    let query = { userid };

    
    if (frequency === "custom" && startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    
    else {
      query.date = {
        $gt: moment()
          .subtract(Number(frequency), "days")
          .toDate(),
      };
    }

    const transections = await transectionModel
    .find(query)
    .sort({ date: -1, createdAt: -1 });

    res.status(200).json(transections);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addTransection = async (req, res) => {
    console.log("Add transaction hit");
    console.log(req.body);
  try {
    console.log("Request Body:", req.body);

    const newTransection = new transectionModel(normalizeTransactionInput(req.body));
    await newTransection.save();

    res.status(201).send('Transaction Created');
  } catch (error) {
    console.log("ADD TRANSACTION ERROR:");
    console.log(error);
    console.log(error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteTransection = async (req, res) => {
  try {
    await transectionModel.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Transaction Deleted Successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Delete Failed",
    });
  }
};

const editTransection = async (req, res) => {
    try {

        await transectionModel.findByIdAndUpdate(
            req.params.id,
            normalizeTransactionInput(req.body)
        );

        res.status(200).json({
            success: true,
            message: "Transaction Updated"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Update Failed"
        });
    }
};

module.exports = {
    getAllTransection,
    addTransection,
    deleteTransection,
    editTransection,
};