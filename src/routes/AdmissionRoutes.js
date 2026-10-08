const express=require("express")
const app= express();
const isAdmin=require("../middleware/adminAuth.js")
const AdmissionControllers=require("../controllers/AdmissionController.js")
const upload = require('../middleware/upload.js');

app.get("/students/admission", isAdmin,AdmissionControllers.getadmisionpage)

app.post("/admin/admission",isAdmin,upload.single("studentPic"),AdmissionControllers.postadmission)


app.get("/fee-payment", isAdmin, AdmissionControllers.getFeePayment);

app.post("/fee-payment", isAdmin, AdmissionControllers.postFeePayment);

app.get( "/fee/student/:studentId",isAdmin,AdmissionControllers.getStudentForFee);

app.get("/students",isAdmin,AdmissionControllers.getAllStudents);

// ========================================
// STUDENT PROFILE
// ========================================

app.get("/admin/students/:id",isAdmin,AdmissionControllers.getStudentProfile);

// ========================================
// DELETE STUDENT
// ========================================

app.get("/students/:id/delete",isAdmin,AdmissionControllers.deleteStudent);

// ========================================
// EDIT STUDENT PAGE
// ========================================

app.get("/students/:id/edit",isAdmin,AdmissionControllers.getEditStudent);


// ========================================
// UPDATE STUDENT
// ========================================

app.post("/students/:id/edit",isAdmin,upload.single("studentPic"),AdmissionControllers.updateStudent);


// Make Attendance Routes
app.get("/attendance",isAdmin,AdmissionControllers.getAttendancePage);
app.post("/attendance/:studentID/present",isAdmin,AdmissionControllers.markPresent)

app.get("/report",isAdmin,AdmissionControllers.getStudentAttendanceReport);

app.get("/due-done-payment",isAdmin,AdmissionControllers.DueDonePayment); // this route help to find Due and Done Pyment moth wise


module.exports=app;