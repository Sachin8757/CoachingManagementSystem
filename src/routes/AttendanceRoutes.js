const express=require("express")
const app=express();
const isAdmin=require("../middleware/adminAuth.js")
const AttendanceController=require("../controllers/AttendanceController.js")






// Make Attendance Routes

app.get("/attendance", AttendanceController.getAttendancePage);

app.post("/attendance/bulk",AttendanceController.bulkMarkAttendance);


app.get("/report",isAdmin,AttendanceController.getStudentAttendanceReport);

// day wise attendance reports
app.get("/class-report",isAdmin,AttendanceController.getClassWiseAttendanceReport);





module.exports=app;