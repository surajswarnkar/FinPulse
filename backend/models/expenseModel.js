import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
    description : {
    type : String,
    required : true
  },
  amount : {
    type : Number,
    required : true
  },
  category: {
    type: String,
    required : true,
    trim: true,
    maxlength: 60,
  },
  date: {
    type: Date,
    required : true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  userName: {
    type: String,
    trim: true,
    maxlength: 80,
  },
  type: {
    type: String,
    default: "expense",  
  }
},{
    timestamps : true
});

 expenseSchema.index({ userId: 1, date: -1 });

const expenseModel = mongoose.models.expense || mongoose.model("expense", expenseSchema);
export default expenseModel;

