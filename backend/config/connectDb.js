const mongoose = require('mongoose');
const colors = require('colors');
const connectDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("MongoDB Connected");
  } catch (error) {
    console.log(error);
    process.exit(1); 
  }
};

module.exports = connectDb