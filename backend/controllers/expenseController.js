
import expenseModel from "../models/expenseModel.js";
import getDateRange from "../utils/dataFilter.js";
import ExcelJS from "exceljs";
import { validateTransactionInput } from "../utils/validateTransaction.js";

// Add Expense
export async function addExpense(req, res) {
    const userId = req.user._id;
    const userName = req.user.name;
    const { errors, value } = validateTransactionInput(req.body);

    try {
        if (errors.length) {
            return res.status(400).json({
                success: false,
                message: errors[0],
                errors
            });
        }

        const newExpense = new expenseModel({
            ...value,
            userId,
            userName
        });

        await newExpense.save();

        res.status(201).json({
            success: true,
            message: "Expense added successfully."
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error adding expense."
        });
    }
}

// Get All Expenses of a User
export async function getAllExpenses(req, res) {
    const userId = req.user._id;

    try {
        const expenses = await expenseModel.find({ userId });
        res.json(expenses);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error fetching expenses."
        });
    }
}

// Update an Expense
export async function updateExpense(req, res) {
    const { id } = req.params;
    const userId = req.user._id;
    const { errors, value } = validateTransactionInput(req.body, { partial: true });

    try {
        if (errors.length) {
            return res.status(400).json({
                success: false,
                message: errors[0],
                errors
            });
        }

        if (Object.keys(value).length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required to update."
            });
        }

        const updatedExpense = await expenseModel.findOneAndUpdate(
            { _id: id, userId },
            { $set: value },
            { new: true, runValidators: true }
        );

        if (!updatedExpense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found."
            });
        }

        res.json({
            success: true,
            message: "Expense updated successfully.",
            data: updatedExpense
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error updating expense."
        });
    }
}

// Delete an Expense
export async function deleteExpense(req, res) {
    const userId = req.user._id;

    try {
        const expense = await expenseModel.findOneAndDelete({
            _id: req.params.id,
            userId
        });

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found."
            });
        }

        res.json({
            success: true,
            message: "Expense deleted successfully."
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Error deleting expense."
        });
    }
}

// Download Expenses Excel
export async function downloadExpensesExcel(req, res) {
    const userId = req.user._id;

    try {
        const expenses = await expenseModel.find({ userId }).sort({ date: -1 });

        const plainData = expenses.map((exp) => ({
            description: exp.description,
            amount: exp.amount,
            category: exp.category,
            date: new Date(exp.date).toLocaleDateString()
        }));

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Expenses");

        worksheet.columns = [
            { header: "Description", key: "description", width: 30 },
            { header: "Amount", key: "amount", width: 15 },
            { header: "Category", key: "category", width: 20 },
            { header: "Date", key: "date", width: 20 }
        ];

        worksheet.addRows(plainData);

        const buffer = await workbook.xlsx.writeBuffer();

        res.setHeader(
            "Content-Disposition",
            'attachment; filename="expenses_details.xlsx"'
        );

        res.type(
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        return res.send(Buffer.from(buffer));

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Server Error."
        });
    }
}

// Get Overview of Expenses
export async function getExpenseOverview(req, res) {
    try {
        const userId = req.user._id;
        const { range = "monthly" } = req.query;
        const { start, end } = getDateRange(range);

        const expenses = await expenseModel
            .find({
                userId,
                date: { $gte: start, $lte: end }
            })
            .sort({ date: -1 });

        const totalExpense = expenses.reduce(
            (acc, cur) => acc + Number(cur.amount || 0),
            0
        );

        const averageExpense =
            expenses.length > 0 ? totalExpense / expenses.length : 0;

        const numberOfTransactions = expenses.length;
        const recentTransactions = expenses.slice(0, 5);

        res.json({
            success: true,
            data: {
                totalExpense,
                averageExpense,
                numberOfTransactions,
                recentTransactions,
                range
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Server Error."
        });
    }
}
