const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },

        studentID: {
            type: String,
            required: true,
            trim: true
        },

        date: {
            type: Date,
            required: true
        },

        month: {
            type: Number,
            required: true,
            min: 1,
            max: 12
        },

        year: {
            type: Number,
            required: true
        },

        status: {
            type: String,
            enum: ["Present", "Absent", "Leave"],
            default: "Absent"
        }
    },
    {
        timestamps: true
    }
);


// Prevent duplicate attendance
// for the same student on the same date
attendanceSchema.index(
    { studentID: 1, date: 1 },
    { unique: true }
);


module.exports = mongoose.model("Attendance", attendanceSchema);