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
exports.postFeePayment=async(req, res)=> {
    try {
        const {
            studentId,
            month,
            amount,
            paymentMethod,
            paymentDate,
            note
        } = req.body;


        // =========================
        // 1. VALIDATION
        // =========================

        if (!studentId || !month || !amount) {
            return res.status(400).send(
                "Student ID, month and amount are required"
            );
        }
        const feeAmount = Number(amount);

        if (isNaN(feeAmount) || feeAmount <= 0) {
            return res.status(400).send(
                "Please enter a valid amount"
            );
        }


        // =========================
        // 2. FIND STUDENT
        // =========================

        const student = await Student.findOne({
            studentID: studentId.trim()
        });

        if (!student) {
            return res.status(404).send(
                "Student not found"
            );
        }
        // =========================
        // 3. CHECK MONTH
        // =========================

        const validMonths = [
            "january",
            "february",
            "march",
            "april",
            "may",
            "june",
            "july",
            "august",
            "september",
            "october",
            "november",
            "december"
        ];

        if (!validMonths.includes(month.toLowerCase())) {
            return res.status(400).send(
                "Invalid month"
            );
        }
        const selectedMonth = month.toLowerCase();
        // =========================
        // 4. UPDATE MONTHLY FEE
        // =========================

        student.monthlyFee[selectedMonth] = feeAmount;
        await student.save();

        // =========================
        // 5. CREATE RECEIPT NUMBER
        // =========================

        const receiptNo =
            `FEE-${new Date().getFullYear()}-${Date.now()}`;


        // =========================
        // 6. CREATE FEE RECEIPT
        // =========================

        const receipt = await Receipt.create({

            receiptNo: receiptNo,

            // Connect receipt with student
            student: student._id,

            studentID: student.studentID,

            type: "fee",

            amount: feeAmount,

            month: selectedMonth,

            paymentDate: paymentDate
                ? new Date(paymentDate)
                : new Date(),

            paymentMethod: paymentMethod || "",

            note: note || ""

        });


        // =========================
        // 7. ADD RECEIPT TO STUDENT
        // =========================

        student.receipts.push(receipt._id);

        await student.save();


        // =========================
        
        // 8. SHOW RECEIPT
        // =========================

        res.render("admission/FeeRecept.ejs", {

            student: student,

            receipt: receipt

        });


    } catch (error) {

        console.log("Fee Payment Error:", error);

        res.status(500).send(
            "Fee payment failed"
        );

    }

}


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

