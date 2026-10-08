const mongoose = require("mongoose");

const receiptSchema = new mongoose.Schema(
    {
        receiptNo: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        // Which student this receipt belongs to
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admission",
            required: true
        },

        // Student ID for easy searching
        studentID: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            enum: ["admission", "fee"],
            required: true
        },

        amount: {
            type: Number,
            default: 0
        },

        month: {
            type: String,
            default: null
        },
        feeYear: {
            type: Number,
            default:null
        },

        paymentDate: {
            type: Date,
            default: Date.now
        },

        paymentMethod: {
            type: String,
            default: ""
        },

        note: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Receipt", receiptSchema);