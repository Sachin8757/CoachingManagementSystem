const Student = require("../Models/Student.js");
const Receipt = require("../Models/Receipt.js");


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
    let student = null;
    let receipt = null;

    try {
        const {
            admissionToken,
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
            monthlyFee = {}
        } = req.body;

        // 1. Validate the form's unique submission token
        if (
            typeof admissionToken !== "string" ||
            !/^[a-f0-9-]{36}$/i.test(admissionToken)
        ) {
            return res.status(400).send(
                "Invalid admission form. Please reopen the admission page."
            );
        }

        // 2. If this form was already processed, reuse its result
        const existingStudent = await Student.findOne({
            admissionToken
        });

        if (existingStudent) {
            const existingReceipt = await Receipt.findOne({
                student: existingStudent._id,
                type: "admission"
            });

            if (existingReceipt) {
                return res.render(
                    "admission/AdmissionRecept.ejs",
                    {
                        student: existingStudent,
                        receipt: existingReceipt
                    }
                );
            }

            return res.status(409).send(
                "This admission is already being processed or its receipt needs attention. Please contact the administrator before submitting again."
            );
        }

        // 3. Generate the next SCC student ID
        // Numeric comparison avoids string sorting errors such as SCC99/SCC100.
        const existingIDs = await Student.find({
            studentID: /^SCC\d+$/
        }).select("studentID").lean();

        let maxNumber = 100;

        for (const record of existingIDs) {
            const number = Number(
                record.studentID.replace("SCC", "")
            );

            if (Number.isInteger(number) && number > maxNumber) {
                maxNumber = number;
            }
        }

        const studentID = `SCC${maxNumber + 1}`;

        // 4. Prepare the student's photo
        const studentPic = req.file ? req.file.path : "";

        // 5. Create the student with the unique submission token
        student = new Student({
            admissionToken,
            studentID,
            name,
            fatherName,
            motherName,
            studentPic,
            address,
            phone,
            fatherPhone,
            monthFee: Number(monthFee) || 0,
            admissionFee: Number(admissionFee) || 0,
            admissionDate: admissionDate || undefined,
            classs,

            monthlyFee: {
                january: Number(monthlyFee.january) || 0,
                february: Number(monthlyFee.february) || 0,
                march: Number(monthlyFee.march) || 0,
                april: Number(monthlyFee.april) || 0,
                may: Number(monthlyFee.may) || 0,
                june: Number(monthlyFee.june) || 0,
                july: Number(monthlyFee.july) || 0,
                august: Number(monthlyFee.august) || 0,
                september: Number(monthlyFee.september) || 0,
                october: Number(monthlyFee.october) || 0,
                november: Number(monthlyFee.november) || 0,
                december: Number(monthlyFee.december) || 0
            },

            status: "active",
            receipts: []
        });

        // Unique index on admissionToken prevents duplicate students.
        await student.save();

        // 6. Create the admission receipt
        const receiptNo =
            `ADM-${new Date().getFullYear()}-${Date.now()}`;

        try {
            receipt = await Receipt.create({
                receiptNo,
                student: student._id,
                studentID: student.studentID,
                type: "admission",
                amount: Number(student.admissionFee) || 0,
                paymentDate: new Date(),
                paymentMethod: "",
                note: "Student admission receipt"
            });

            student.receipts.push(receipt._id);
            await student.save();

        } catch (receiptError) {
            // Avoid leaving a half-created admission if receipt creation fails.
            if (receipt) {
                await Receipt.deleteOne({ _id: receipt._id }).catch(() => {});
            }

            await Student.deleteOne({ _id: student._id }).catch(() => {});

            throw receiptError;
        }

        // 7. Display the receipt
        return res.render(
            "admission/AdmissionRecept.ejs",
            {
                student,
                receipt
            }
        );

    } catch (error) {
        console.error("STUDENT ADMISSION ERROR:", error);

        // A concurrent request may have saved the same token first.
        if (error.code === 11000) {
            const token = req.body?.admissionToken;

            if (token) {
                const savedStudent = await Student.findOne({
                    admissionToken: token
                });

                if (savedStudent) {
                    const savedReceipt = await Receipt.findOne({
                        student: savedStudent._id,
                        type: "admission"
                    });

                    if (savedReceipt) {
                        return res.render(
                            "admission/AdmissionRecept.ejs",
                            {
                                student: savedStudent,
                                receipt: savedReceipt
                            }
                        );
                    }
                }
            }

            return res.status(409).send(
                "This admission request has already been received. Please check the student list before trying again."
            );
        }

        return res.status(500).send(
            "Admission could not be completed. Please check the server logs before trying again."
        );
    }
};





exports.getFeePayment=(req,res)=>{
    res.render("admission/FeePayment.ejs")
}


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

// Add this import at the top of your student controller.
// If Receipt is already imported, do not add it again.
exports.getStudentProfile = async (req, res) => {
    try {
        const { id } = req.params;

        // Find student
        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).send("Student not found.");
        }

        // Find all receipts belonging to this student
        const receipts = await Receipt.find({
            studentID: student.studentID
        }).sort({ paymentDate: -1, createdAt: -1 }).lean();

        // Open profile page with student and receipts
        res.render("admin/students/profile", {
            title: "Student Profile",
            pageCSS: "/css/admin/students/profile.css",
            student,
            receipts
        });

    } catch (error) {
        console.error("STUDENT PROFILE ERROR:", error);
        res.status(500).send("Unable to load student profile.");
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



exports.getStudentReceipt = async (req, res) => {
    try {
        const { id, receiptId } = req.params;

        // Find the student
        const student = await Student.findById(id).lean();

        if (!student) {
            return res.status(404).send("Student not found.");
        }

        // Find this receipt and verify that it belongs to this student
        const receipt = await Receipt.findOne({
            _id: receiptId,
            studentID: student.studentID
        }).lean();

        if (!receipt) {
            return res.status(404).send("Receipt not found.");
        }

        res.render("admin/students/receiptDetail", {
            title: "Payment Receipt",
            student,
            receipt
        });

    } catch (error) {
        console.error("STUDENT RECEIPT ERROR:", error);

        if (error.name === "CastError") {
            return res.status(404).send("Receipt not found.");
        }

        res.status(500).send("Unable to load receipt.");
    }
};
