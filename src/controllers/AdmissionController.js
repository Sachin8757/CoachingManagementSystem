const Student = require("../Models/Student.js");
const Receipt = require("../Models/Receipt.js");
const Attendance = require("../Models/Attendance");

// ========================================
// GET ADMISSION PAGE
// ========================================

exports.getadmisionpage = async (req, res) => {

    res.render("admission/admission.ejs", {
        title: "Student Admission",
        pageCSS: "/css/admin/students/admission.css"
    });

};


// ========================================
// POST ADMISSION
// ========================================

exports.postadmission = async (req, res) => {

    try {

        // ========================================
        // GET FORM DATA
        // ========================================

        const {
            name,
            fatherName,
            motherName,
            address,
            phone,
            fatherPhone,
            admissionFee,
            monthFee,
            admissionDate,
            classs,

            january,
            february,
            march,
            april,
            may,
            june,
            july,
            august,
            september,
            october,
            november,
            december

        } = req.body;
        // ========================================
        // GENERATE STUDENT ID
        // ========================================

        const lastStudent = await Student
            .findOne({
                studentID: /^SCC\d+$/
            })
            .sort({
                studentID: -1
            });


        let nextNumber = 101;


        if (lastStudent) {

            const lastNumber = parseInt(
                lastStudent.studentID.replace("SCC", "")
            );

            if (!isNaN(lastNumber)) {

                nextNumber = lastNumber + 1;

            }

        }

        const studentID = `SCC${nextNumber}`;
        // ========================================
        // CLOUDINARY IMAGE
        // ========================================

        let studentPic = "";

        if (req.file) {

            studentPic = req.file.path;

        }


        // ========================================
        // CREATE STUDENT
        // ========================================

        const student = new Student({

            studentID,

            name,

            fatherName,

            motherName,

            studentPic,

            address,

            phone,

            fatherPhone,

            monthFee,

            admissionFee,

            admissionDate,
            classs,

            monthlyFee: {

                january:
                    Number(january) || 0,

                february:
                    Number(february) || 0,

                march:
                    Number(march) || 0,

                april:
                    Number(april) || 0,

                may:
                    Number(may) || 0,

                june:
                    Number(june) || 0,

                july:
                    Number(july) || 0,

                august:
                    Number(august) || 0,

                september:
                    Number(september) || 0,

                october:
                    Number(october) || 0,

                november:
                    Number(november) || 0,

                december:
                    Number(december) || 0

            },

            status: "active"

        });
        // ========================================
        // SAVE STUDENT FIRST
        // ========================================

        await student.save();
        // ========================================
        // CREATE ADMISSION RECEIPT
        // ========================================

        const receiptNo =
            `ADM-${new Date().getFullYear()}-${Date.now()}`;


        const receipt = await Receipt.create({

            receiptNo,

            student: student._id,

            studentID: student.studentID,

            type: "admission",

            amount:
                Number(student.admissionFee) || 0,

            paymentDate: new Date(),

            paymentMethod: "",

            note:
                "Student admission receipt"

        });


        // ========================================
        // ADD RECEIPT TO STUDENT
        // ========================================

        student.receipts.push(
            receipt._id
        );


        await student.save();


        // ========================================
        // SHOW RECEIPT
        // ========================================

        res.render(
            "admission/AdmissionRecept.ejs",
            {
                student,
                receipt
            }
        );


    } catch (error) {

        console.error(
            "STUDENT ADMISSION ERROR:",
            error
        );
        res.status(500).send(error);

    }

};



exports.getFeePayment=(req,res)=>{
    res.render("admission/FeePayment.ejs")
}

// ========================
// POST FEE PAYMENT
// =========================
// exports.postFeePayment=async(req, res)=> {
//     try {
//         const {
//             studentId,
//             month,
//             amount,
//             paymentMethod,
//             paymentDate,
//             note
//         } = req.body;


//         // =========================
//         // 1. VALIDATION
//         // =========================

//         if (!studentId || !month || !amount) {
//             return res.status(400).send(
//                 "Student ID, month and amount are required"
//             );
//         }
//         const feeAmount = Number(amount);

//         if (isNaN(feeAmount) || feeAmount <= 0) {
//             return res.status(400).send(
//                 "Please enter a valid amount"
//             );
//         }


//         // =========================
//         // 2. FIND STUDENT
//         // =========================

//         const student = await Student.findOne({
//             studentID: studentId.trim()
//         });

//         if (!student) {
//             return res.status(404).send(
//                 "Student not found"
//             );
//         }
//         // =========================
//         // 3. CHECK MONTH
//         // =========================

//         const validMonths = [
//             "january",
//             "february",
//             "march",
//             "april",
//             "may",
//             "june",
//             "july",
//             "august",
//             "september",
//             "october",
//             "november",
//             "december"
//         ];

//         if (!validMonths.includes(month.toLowerCase())) {
//             return res.status(400).send(
//                 "Invalid month"
//             );
//         }
//         const selectedMonth = month.toLowerCase();
//         // =========================
//         // 4. UPDATE MONTHLY FEE
//         // =========================

//         student.monthlyFee[selectedMonth] = feeAmount;
//         await student.save();

//         // =========================
//         // 5. CREATE RECEIPT NUMBER
//         // =========================

//         const receiptNo =
//             `FEE-${new Date().getFullYear()}-${Date.now()}`;


//         // =========================
//         // 6. CREATE FEE RECEIPT
//         // =========================

//         const receipt = await Receipt.create({

//             receiptNo: receiptNo,

//             // Connect receipt with student
//             student: student._id,

//             studentID: student.studentID,

//             type: "fee",

//             amount: feeAmount,

//             month: selectedMonth,

//             paymentDate: paymentDate
//                 ? new Date(paymentDate)
//                 : new Date(),

//             paymentMethod: paymentMethod || "",

//             note: note || ""

//         });


//         // =========================
//         // 7. ADD RECEIPT TO STUDENT
//         // =========================

//         student.receipts.push(receipt._id);

//         await student.save();


//         // =========================
        
//         // 8. SHOW RECEIPT
//         // =========================

//         res.render("admission/FeeRecept.ejs", {

//             student: student,

//             receipt: receipt

//         });


//     } catch (error) {

//         console.log("Fee Payment Error:", error);

//         res.status(500).send(
//             "Fee payment failed"
//         );

//     }

// }

exports.postFeePayment = async (req, res) => {
    try {
        const {
            studentId,
            month,
            amount,
            paymentMethod,
            paymentDate,
            note
        } = req.body;

        if (!studentId || !month || !amount) {
            return res.status(400).send("Student ID, month and amount are required");
        }

        const feeAmount = Number(amount);

        if (isNaN(feeAmount) || feeAmount <= 0) {
            return res.status(400).send("Please enter a valid amount");
        }

        const student = await Student.findOne({
            studentID: studentId.trim()
        });

        if (!student) {
            return res.status(404).send("Student not found");
        }

        const validMonths = [
            "january", "february", "march", "april",
            "may", "june", "july", "august",
            "september", "october", "november", "december"
        ];

        const selectedMonth = month.toLowerCase();

        if (!validMonths.includes(selectedMonth)) {
            return res.status(400).send("Invalid month");
        }

        // Fee year = jis year ki fee pay ki ja rahi hai
        const feeYear = Number(req.body.feeYear) || new Date().getFullYear();

        student.monthlyFee[selectedMonth] = feeAmount;
        await student.save();

        const receiptNo = `FEE-${feeYear}-${Date.now()}`;

        const receipt = await Receipt.create({
            receiptNo,
            student: student._id,
            studentID: student.studentID,
            type: "fee",
            amount: feeAmount,
            month: selectedMonth,
            feeYear: feeYear,
            paymentDate: paymentDate
                ? new Date(paymentDate)
                : new Date(),
            paymentMethod: paymentMethod || "",
            note: note || ""
        });

        student.receipts.push(receipt._id);
        await student.save();

        res.render("admission/FeeRecept.ejs", {
            student,
            receipt
        });

    } catch (error) {
        console.log("Fee Payment Error:", error);
        res.status(500).send("Fee payment failed");
    }
};


exports. getStudentForFee= async(req, res)=> {

    try {

        const { studentId } = req.params;

        const student = await Student.findOne({
            studentID: studentId
        });

        if (!student) {

            return res.status(404).json({
                success: false,
                message: "Student not found"
            });

        }

        return res.status(200).json({
            success: true,
            student: student
        });

    } catch (error) {

        console.log("Student Search Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });

    }
}



// ========================================
// ALL STUDENTS
// ========================================

exports.getAllStudents = async (req, res) => {

    try {

        const students = await Student
            .find()
            .sort({ studentID: 1 });

        res.render(
            "admin/students/index", {students });

    } catch (error) {

        console.error(
            "GET ALL STUDENTS ERROR:",
            error
        );

        res.status(500).send(
            "Unable to load students."
        );
    }
};



// ========================================
// STUDENT PROFILE
// ========================================

exports.getStudentProfile = async (req, res) => {

    try {

        const { id } = req.params;

        const student = await Student.findById(id);

        if (!student) {

            return res.status(404).send(
                "Student not found."
            );
        }

        res.render(
            "admin/students/profile",
            {
                title: "Student Profile",

                pageCSS:
                    "/css/admin/students/profile.css",

                student
            }
        );

    } catch (error) {

        console.error(
            "STUDENT PROFILE ERROR:",
            error
        );

        res.status(500).send(
            "Unable to load student profile."
        );
    }
};



// ========================================
// DELETE STUDENT
// ========================================

exports.deleteStudent = async (req, res) => {

    try {

        const { id } = req.params;

        const student =
            await Student.findById(id);

        if (!student) {

            return res.status(404).send(
                "Student not found."
            );
        }


        await Student.findByIdAndDelete(id);


        res.redirect(
            "/students"
        );

    } catch (error) {

        console.error(
            "DELETE STUDENT ERROR:",
            error
        );

        res.status(500).send(
            "Unable to delete student."
        );
    }
};



// ========================================
// EDIT STUDENT PAGE
// ========================================

exports.getEditStudent = async (req, res) => {

    try {

        const { id } = req.params;

        const student = await Student.findById(id);

        if (!student) {

            return res.status(404).send(
                "Student not found."
            );
        }

        res.render(
            "admin/students/edit",
            {
                title: "Edit Student",

                pageCSS:
                    "/css/admin/students/edit.css",

                student
            }
        );

    } catch (error) {

        console.error(
            "EDIT STUDENT PAGE ERROR:",
            error
        );

        res.status(500).send(
            "Unable to load edit page."
        );
    }
};

// ========================================
// UPDATE STUDENT
// ========================================

exports.updateStudent = async (req, res) => {

    try {

        const { id } = req.params;


        // ========================================
        // GET FORM DATA
        // ========================================

        const {
            name,
            fatherName,
            motherName,
            address,
            phone,
            fatherPhone,
            admissionFee,
            monthFee,
            admissionDate,

            january,
            february,
            march,
            april,
            may,
            june,
            july,
            august,
            september,
            october,
            november,
            december

        } = req.body;


        // ========================================
        // FIND STUDENT
        // ========================================

        const student =
            await Student.findById(id);


        if (!student) {

            return res.status(404).send(
                "Student not found."
            );
        }


        // ========================================
        // UPDATE BASIC INFORMATION
        // ========================================

        student.name = name;

        student.fatherName = fatherName;

        student.motherName = motherName;

        student.address = address;

        student.phone = phone;

        student.fatherPhone = fatherPhone;

        student.admissionFee =
            Number(admissionFee) || 0;

        student.monthFee =
            Number(monthFee) || 0;

        student.admissionDate =
            admissionDate;


        // ========================================
        // UPDATE MONTHLY FEES
        // ========================================

        student.monthlyFee = {

            january: Number(january) || 0,

            february: Number(february) || 0,

            march: Number(march) || 0,

            april: Number(april) || 0,

            may: Number(may) || 0,

            june: Number(june) || 0,

            july: Number(july) || 0,

            august: Number(august) || 0,

            september: Number(september) || 0,

            october: Number(october) || 0,

            november: Number(november) || 0,

            december: Number(december) || 0

        };


        // ========================================
        // UPDATE CLOUDINARY PHOTO
        // ========================================

        if (req.file) {

            student.studentPic =
                req.file.path;

        }


        // ========================================
        // SAVE
        // ========================================

        await student.save();


        // ========================================
        // REDIRECT PROFILE
        // ========================================

        res.redirect(
            `/admin/students/${student._id}`
        );


    } catch (error) {

        console.error(
            "UPDATE STUDENT ERROR:",
            error
        );

        res.status(500).send(
            "Unable to update student."
        );
    }
};



// ==========================================
// SHOW ATTENDANCE PAGE
// ==========================================

exports.getAttendancePage = async (req, res) => {
    try {

        // ==========================================
        // TODAY'S DATE
        // ==========================================

        const now = new Date();

        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);


        // ==========================================
        // GET STUDENTS WHO ARE ALREADY PRESENT TODAY
        // ==========================================

        const todayAttendance = await Attendance.find({
            date: {
                $gte: startOfDay,
                $lte: endOfDay
            },
            status: "Present"
        }).select("student");


        // Get their Student ObjectIds
        const presentStudentIds = todayAttendance.map(
            attendance => attendance.student
        );


        // ==========================================
        // GET ACTIVE STUDENTS
        // EXCLUDE TODAY'S PRESENT STUDENTS
        // ==========================================

        const students = await Student.find({
            status: "active",
            _id: {
                $nin: presentStudentIds
            }
        }).sort({
            studentID: 1
        });


        // ==========================================
        // SEND TO EJS
        // ==========================================

        res.render("admin/attendance", {
            students
        });


    } catch (error) {

        console.error("Attendance page error:", error);

        res.status(500).send("Something went wrong");
    }
};

// ==========================================
// MARK STUDENT PRESENT
// ==========================================

exports.markPresent = async (req, res) => {
    try {
        const { studentID } = req.params;
        // Find student
        const student = await Student.findOne({
            studentID: studentID
        });
        if (!student) {
            return res.status(404).send("Student not found");
        }
        // ==========================================
        // CURRENT DATE
        // ==========================================
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();
        // ==========================================
        // CHECK TODAY'S ATTENDANCE
        // ==========================================
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);
        const alreadyMarked = await Attendance.findOne({
            student: student._id,
            date: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });
        if (alreadyMarked) {
            return res.redirect("/attendance");
        }
        // ==========================================
        // CREATE ATTENDANCE
        // ==========================================

        const attendance = new Attendance({
            student: student._id,
            studentID: student.studentID,
            date: now,
            month: month,
            year: year,
            status: "Present"

        });
        await attendance.save();
        // ==========================================
        // REDIRECT BACK
        // ==========================================
        res.redirect("/attendance");

    } catch (error) {

        console.error("Mark attendance error:", error);

        res.status(500).send("Unable to mark attendance");
    }
};


// ======================================================
// STUDENT ATTENDANCE REPORT
// ======================================================
exports.getStudentAttendanceReport = async (req, res) => {
    try {
        const {
            studentID = "",
            month = "",
            year = ""
        } = req.query;

        let student = null;
        let attendance = [];
        let summary = null;
        let error = null;

        // Search tabhi chale jab teeno values available hon
        if (studentID && month && year) {

            const cleanStudentID = studentID.trim();

            // Student find
            student = await Student.findOne({
                studentID: cleanStudentID
            });

            if (!student) {

                error = "Student ID not found.";

            } else {

                const selectedMonth = Number(month);
                const selectedYear = Number(year);

                // Selected student + month + year attendance
                const records = await Attendance.find({
                    student: student._id,
                    month: selectedMonth,
                    year: selectedYear
                }).sort({
                    date: 1
                });

                // Present dates
                const presentDates = new Set(
                    records
                        .filter(record => record.status === "Present")
                        .map(record => {
                            return new Date(record.date).getDate();
                        })
                );

                // Total days in selected month
                const totalDays = new Date(
                    selectedYear,
                    selectedMonth,
                    0
                ).getDate();

                let present = 0;
                let absent = 0;
                let holiday = 0;

                // Generate complete month
                for (let day = 1; day <= totalDays; day++) {

                    const date = new Date(
                        selectedYear,
                        selectedMonth - 1,
                        day
                    );

                    let status;

                    // Sunday = Holiday
                    if (date.getDay() === 0) {

                        status = "Holiday";
                        holiday++;

                    } else if (presentDates.has(day)) {

                        status = "Present";
                        present++;

                    } else {

                        status = "Absent";
                        absent++;
                    }

                    attendance.push({
                        date,
                        dayNumber: day,
                        dayName: date.toLocaleDateString("en-IN", {
                            weekday: "long"
                        }),
                        status
                    });
                }

                const workingDays = present + absent;

                const percentage = workingDays > 0
                    ? ((present / workingDays) * 100).toFixed(2)
                    : "0.00";

                summary = {
                    present,
                    absent,
                    holiday,
                    workingDays,
                    percentage
                };
            }
        }

        res.render("admin/studentAttendanceReport", {
            student,
            attendance,
            summary,
            error,

            filters: {
                studentID,
                month,
                year
            }
        });

    } catch (error) {

        console.error(
            "Student attendance report error:",
            error
        );

        res.status(500).send(
            "Unable to load attendance report"
        );
    }
};


// this routes help to check due and done payment
// =====================================================
// CHECK PAYMENT DONE / DUE
// =====================================================
// =====================================================
// CHECK PAYMENT DONE / DUE
// =====================================================

exports.DueDonePayment = async (req, res) => {
    try {
        const currentDate = new Date();

        const selectedMonth =
            req.query.month ||
            currentDate.toLocaleString("en-US", {
                month: "long"
            }).toLowerCase();

        const selectedYear =
            Number(req.query.year) || currentDate.getFullYear();

        const students = await Student.find({
            status: { $ne: "inactive" }
        }).sort({ studentID: 1 });

        // Receipt ko paymentDate se nahi,
        // month + feeYear se find kar rahe hain
        const receipts = await Receipt.find({
            type: "fee",
            month: selectedMonth,
            feeYear: selectedYear
        });

        const paidMap = new Map();

        receipts.forEach(receipt => {
            const id = String(receipt.studentID);

            paidMap.set(id, {
                amount: receipt.amount || 0,
                paymentDate: receipt.paymentDate
            });
        });

        const paidStudents = [];
        const dueStudents = [];

        students.forEach(student => {
            const payment = paidMap.get(String(student.studentID));

            if (payment) {
                paidStudents.push({
                    ...student.toObject(),
                    paidAmount: payment.amount,
                    paymentDate: payment.paymentDate
                });
            } else {
                dueStudents.push(student);
            }
        });

        res.render("admin/feeStatus", {
            paidStudents,
            dueStudents,
            selectedMonth,
            selectedYear
        });

    } catch (error) {
        console.log("Due Done Payment Error:", error);
        res.status(500).send("Unable to load payment status");
    }
};