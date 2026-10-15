const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
    {
        // ==============================
        // STUDENT BASIC INFORMATION
        // ==============================

        studentID: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },
        classs: {
            type:String,
            required:true,
        },
        fatherName: {
            type: String,
            required: true,
            trim: true
        },

        motherName: {
            type: String,
            required: true,
            trim: true
        },

        studentPic: {
            type: String,
            default: ""
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        fatherPhone: {
            type: String,
            required: true,
            trim: true
        },


        // ==============================
        // ADMISSION
        // ==============================

        admissionFee: {
            type: Number,
            default: 0
        },
        monthFee:{
            type: String,
            default: 0,
        },

        admissionDate: {
            type: Date,
            default: Date.now
        },
        
        admissionToken: {
            type: String,
            unique: true,
            sparse: true
        },

        // ==============================
        // MONTHLY FEES
        // ==============================

        monthlyFee: {
            january: {
                type: Number,
                default: 0
            },

            february: {
                type: Number,
                default: 0
            },

            march: {
                type: Number,
                default: 0
            },

            april: {
                type: Number,
                default: 0
            },

            may: {
                type: Number,
                default: 0
            },

            june: {
                type: Number,
                default: 0
            },

            july: {
                type: Number,
                default: 0
            },

            august: {
                type: Number,
                default: 0
            },

            september: {
                type: Number,
                default: 0
            },

            october: {
                type: Number,
                default: 0
            },

            november: {
                type: Number,
                default: 0
            },

            december: {
                type: Number,
                default: 0
            }
        },
        // All receipts belonging to this student
        receipts: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Receipt"
            }
        ],
        Attendance: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Attendance"
            }
        ],
        // ==============================
        // STUDENT STATUS
        // ==============================

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }

    },

    {
        timestamps: true
    }
);


module.exports = mongoose.model(
    "Student",
    studentSchema
);