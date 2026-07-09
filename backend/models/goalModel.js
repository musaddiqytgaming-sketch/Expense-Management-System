const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema({

    userid:{
        type:String,
        required:true
    },

    title:{
        type:String,
        required:true
    },

    targetAmount:{
        type:Number,
        required:true
    },


    currentAmount:{
        type:Number,
        default:0
    },


    deadline:{
        type:Date
    },


    // Smart Goal System

    monthlyContribution:{
        type:Number,
        default:0
    },


    emergencyProtected:{
        type:Number,
        default:0
    },


    futureSavings:{
        type:Number,
        default:0
    },


    progress:{
        type:Number,
        default:0
    },


    status:{
        type:String,
        default:"Active"
    }


},
{
    timestamps:true
});


module.exports =
mongoose.model("goals", goalSchema);