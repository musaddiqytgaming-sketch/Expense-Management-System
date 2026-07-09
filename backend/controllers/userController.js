const userModel = require('../models/userModel');

const loginController = async (req, res) => {
  console.log("LOGIN ROUTE HIT");
  console.log(req.body);

  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });

    console.log("FOUND USER:", user);

    if (!user) {
      return res.status(404).send("User not found");
    }

    if (user.password !== password) {
      return res.status(401).send("Invalid credentials");
    }

    return res.status(200).json({
      success: true,
      user,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};  
const registerController = async (req, res) => {
  try {
    console.log("REGISTER HIT");
    console.log(req.body);

    const newUser = new userModel(req.body);

    await newUser.save();

    console.log("USER SAVED:", newUser);

    res.status(201).json({
      success: true,
      newUser,
    });
  } catch (error) {
    console.log("REGISTER ERROR:", error);

    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = { loginController, registerController };    