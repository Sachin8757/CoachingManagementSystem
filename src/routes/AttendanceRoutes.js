const express=require("express")
const app=express();
const isAdmin=require("../middleware/adminAuth.js")
const AttendanceController=require("../controllers/AttendanceController.js")






// Make Attendance Routes
app.get("/attendance",isAdmin,AttendanceController.getAttendancePage);
app.post("/attendance/:studentID/present",isAdmin,AttendanceController.markPresent)

app.get("/report",isAdmin,AttendanceController.getStudentAttendanceReport);

// day wise attendance reports
app.get("/class-report",isAdmin,AttendanceController.getClassWiseAttendanceReport);





module.exports=app;