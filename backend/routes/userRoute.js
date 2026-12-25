import express from "express";
import {getCurrentUser, loginUser, registerUser,updatePassword,updateProfile} from "../controllers/userController.js";
import authMiddleware from "../middleware/auth.js";


const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);

// Protected Route
userRouter.get("/me", authMiddleware, getCurrentUser);
userRouter.put("/profile", authMiddleware, updateProfile);
userRouter.put("/password", authMiddleware, updatePassword);



import User from "../models/userModels.js";
import Income from "../models/incomeModel.js";
import Expense from "../models/expenseModel.js";


userRouter.delete("/delete", authMiddleware, async (req, res) => {
  const mongoose = await import("mongoose").then((module) => module.default);
  const session = await mongoose.startSession();

  try {
    const userId = req.user._id || req.user.id;

    await session.withTransaction(async () => {
      await Income.deleteMany({ userId }, { session });
      await Expense.deleteMany({ userId }, { session });

      const deletedUser = await User.findByIdAndDelete(userId, {
        session,
      });

      if (!deletedUser) {
        throw new Error("User account not found.");
      }
    });

    return res.status(200).json({
      success: true,
      message: "User and all income/expense data deleted successfully.",
    });
  } catch (err) {
    console.error("Account deletion error:", err);

    return res.status(500).json({
      success: false,
      message: "Account deletion failed. No changes were committed.",
    });
  } finally {
    await session.endSession();
  }
});












// import User from "../models/userModels.js";

// userRouter.delete("/delete", authMiddleware, async (req, res) => {
//   try {
//     await User.findByIdAndDelete(req.user._id || req.user.id);
//     res.json({ success: true, message: "User deleted from database" });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });
export default userRouter;