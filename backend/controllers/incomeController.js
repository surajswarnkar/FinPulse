
import incomeModel from "../models/incomeModel.js";
import ExcelJS from "exceljs";
import getDateRange from "../utils/dataFilter.js";
import { validateTransactionInput } from "../utils/validateTransaction.js";

// Create Income
export async function addIncome(req, res) {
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

        const newIncome = new incomeModel({
            ...value,
            userId,
            userName
        });

        await newIncome.save();

        res.status(201).json({
            success: true,
            message: "Income added successfully."
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Server Error."
        });
    }
}

// Get All Income of a User
export async function getAllIncome(req, res) {
    const userId = req.user._id;

    try {
        const incomes = await incomeModel.find({ userId }).sort({ date: -1 });
        res.json(incomes);

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Server Error."
        });
    }
}

// Update Income
export async function updateIncome(req, res) {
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

        const updatedIncome = await incomeModel.findOneAndUpdate(
            { _id: id, userId },
            { $set: value },
            { new: true, runValidators: true }
        );

        if (!updatedIncome) {
            return res.status(404).json({
                success: false,
                message: "Income not found or you are not authorized to update it."
            });
        }

        res.json({
            success: true,
            message: "Income updated successfully.",
            data: updatedIncome
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Server Error."
        });
    }
}

// Delete Income
export async function deleteIncome(req, res) {
    const userId = req.user._id;

    try {
        const income = await incomeModel.findOneAndDelete({
            _id: req.params.id,
            userId
        });

        if (!income) {
            return res.status(404).json({
                success: false,
                message: "Income not found or you are not authorized to delete it."
            });
        }

        res.json({
            success: true,
            message: "Income deleted successfully."
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Server Error."
        });
    }
}

// Download Income Excel
export async function downloadIncomeExcel(req, res) {
    const userId = req.user._id;

    try {
        const income = await incomeModel.find({ userId }).sort({ date: -1 });

        const plainData = income.map((inc) => ({
            description: inc.description,
            amount: inc.amount,
            category: inc.category,
            date: new Date(inc.date).toLocaleDateString()
        }));

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Income");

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
            'attachment; filename="income_details.xlsx"'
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

// Get Overview of Income
export async function getIncomeOverview(req, res) {
    try {
        const userId = req.user._id;
        const { range = "monthly" } = req.query;
        const { start, end } = getDateRange(range);

        const income = await incomeModel
            .find({
                userId,
                date: { $gte: start, $lte: end }
            })
            .sort({ date: -1 });

        const totalIncome = income.reduce(
            (acc, cur) => acc + Number(cur.amount || 0),
            0
        );

        const averageIncome =
            income.length > 0 ? totalIncome / income.length : 0;

        const numberOfTransactions = income.length;
        const recentTransactions = income.slice(0, 9);

        res.json({
            success: true,
            data: {
                totalIncome,
                averageIncome,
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
