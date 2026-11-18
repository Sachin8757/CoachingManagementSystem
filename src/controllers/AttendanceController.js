const Student = require("../Models/Student.js");
const Attendance = require("../Models/Attendance");

// ==========================================
// SHOW ATTENDANCE PAGE
// ==========================================



exports.getAttendancePage = async (req, res) => {
    try {
        const now = new Date();

        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);

        // Get all active students
        const students = await Student.find({
            status: "active"
        })
            .sort({ studentID: 1 })
            .lean();

        // Get today's attendance
        const records = await Attendance.find({
            date: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        })
            .select("studentID status")
            .lean();

        // Build today's attendance map
        const attendanceMap = {};

        records.forEach(record => {
            attendanceMap[record.studentID] = record.status;
        });

        res.render("admin/attendance", {
            students,
            attendanceMap
        });

    } catch (error) {
        console.error("Attendance page error:", error);
        res.status(500).send("Something went wrong");
    }
};


// ==========================================
// BULK MARK ATTENDANCE
// ==========================================


exports.bulkMarkAttendance = async (req, res) => {
    try {
        const { classs, records } = req.body;

        if (
            !classs ||
            !Array.isArray(records) ||
            records.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select a class and mark attendance."
            });
        }

        const studentIDs = records.map(record =>
            String(record.studentID || "").trim()
        );

        // Validate IDs
        if (
            studentIDs.some(id => !id) ||
            new Set(studentIDs).size !== studentIDs.length
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or duplicate student records."
            });
        }

        // Validate statuses
        const validStatuses = ["Present", "Absent"];

        if (records.some(record =>
            !validStatuses.includes(record.status)
        )) {
            return res.status(400).json({
                success: false,
                message: "Invalid attendance status."
            });
        }

        // Fetch students from selected class
        const students = await Student.find({
            status: "active",
            classs: classs
        })
            .select("_id studentID classs")
            .lean();

        if (!students.length) {
            return res.status(404).json({
                success: false,
                message: "No active students found in this class."
            });
        }

        // Validate submitted students
        const studentMap = new Map(
            students.map(student => [
                String(student.studentID).trim(),
                student
            ])
        );

        if (studentIDs.some(id => !studentMap.has(id))) {
            return res.status(400).json({
                success: false,
                message: "Invalid student list. Please refresh and try again."
            });
        }

        const statusMap = new Map(
            records.map(record => [
                String(record.studentID).trim(),
                record.status
            ])
        );

        // Today's date range
        const now = new Date();

        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);

        const month = now.getMonth() + 1;
        const year = now.getFullYear();

        // Find students already marked Present today
        const alreadyPresent = await Attendance.find({
            studentID: { $in: studentIDs },
            date: {
                $gte: startOfDay,
                $lte: endOfDay
            },
            status: "Present"
        })
            .select("studentID")
            .lean();

        const alreadyPresentIDs = new Set(
            alreadyPresent.map(record =>
                String(record.studentID).trim()
            )
        );

        // Exclude already-Present students
        const pendingStudents = studentIDs
            .filter(id => !alreadyPresentIDs.has(id))
            .map(id => studentMap.get(id));

        if (pendingStudents.length === 0) {
            return res.json({
                success: true,
                message: "All submitted students are already marked Present.",
                total: 0,
                skipped: alreadyPresent.length
            });
        }

        // Save only pending students
        const operations = pendingStudents.map(student => ({
            updateOne: {
                filter: {
                    student: student._id,
                    date: {
                        $gte: startOfDay,
                        $lte: endOfDay
                    }
                },
                update: {
                    $set: {
                        studentID: student.studentID,
                        date: startOfDay,
                        month,
                        year,
                        status: statusMap.get(
                            String(student.studentID).trim()
                        )
                    }
                },
                upsert: true
            }
        }));

        await Attendance.bulkWrite(operations, {
            ordered: true
        });

        return res.json({
            success: true,
            message: `Attendance saved for ${pendingStudents.length} students. ${alreadyPresent.length} already-Present students skipped.`,
            total: pendingStudents.length,
            skipped: alreadyPresent.length
        });

    } catch (error) {
        console.error("Bulk attendance error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save attendance. Please try again."
        });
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


exports.getClassWiseAttendanceReport = async (req, res) => {
    try {
        // 1. Get selected filters
        const { classs, date, month, year } = req.query;

        // 2. Get available classes
        const classOptions = await Student.distinct("classs", {
            status: "active"
        });

        // Sort classes
        const classOrder = [
            "Nursery", "LKG", "UKG",
            "Class 1", "Class 2", "Class 3", "Class 4",
            "Class 5", "Class 6", "Class 7", "Class 8",
            "Class 9", "Class 10", "Class 11", "Class 12"
        ];

        classOptions.sort((a, b) => {
            const aIndex = classOrder.indexOf(a);
            const bIndex = classOrder.indexOf(b);

            if (aIndex === -1 && bIndex === -1) {
                return a.localeCompare(b, undefined, {
                    numeric: true
                });
            }

            if (aIndex === -1) return 1;
            if (bIndex === -1) return -1;

            return aIndex - bIndex;
        });

        // 3. Prepare data for the page
        const currentYear = new Date().getFullYear();

        const filters = {
            classs: classs || "",
            date: date || "",
            month: month || "",
            year: year || ""
        };

        let students = [];
        let presentStudents = [];
        let absentStudents = [];
        let isHoliday = false;
        let searched = false;
        let error = "";

        // 4. Run report only when all filters are selected
        if (classs && date && month && year) {
            const selectedDate = new Date(
                Number(year),
                Number(month) - 1,
                Number(date)
            );

            // Check that selected date is valid
            const validDate =
                selectedDate.getFullYear() === Number(year) &&
                selectedDate.getMonth() === Number(month) - 1 &&
                selectedDate.getDate() === Number(date) &&
                Number(year) >= 2000 &&
                Number(year) <= currentYear + 2;

            if (!validDate) {
                error = "Please select a valid date, month and year.";
            } else if (!classOptions.includes(classs)) {
                error = "Please select a valid class.";
            } else {
                searched = true;

                // 5. Check if selected day is Sunday
                isHoliday = selectedDate.getDay() === 0;

                if (!isHoliday) {
                    // 6. Get active students, including their photos
                    students = await Student.find({
                        status: "active",
                        classs: classs
                    })
                        .select("name studentID phone classs studentPic")
                        .sort({ studentID: 1 })
                        .lean();

                    // 7. Get attendance records for the selected day
                    const startOfDay = new Date(selectedDate);
                    startOfDay.setHours(0, 0, 0, 0);

                    const endOfDay = new Date(selectedDate);
                    endOfDay.setHours(23, 59, 59, 999);

                    const records = await Attendance.find({
                        student: { $in: students.map(s => s._id) },
                        date: {
                            $gte: startOfDay,
                            $lte: endOfDay
                        }
                    })
                        .select("student status")
                        .lean();

                    // 8. Separate present and absent students
                    const presentIDs = records
                        .filter(record => record.status === "Present")
                        .map(record => String(record.student));

                    presentStudents = students.filter(student =>
                        presentIDs.includes(String(student._id))
                    );

                    absentStudents = students.filter(student =>
                        !presentIDs.includes(String(student._id))
                    );
                }
            }
        }

        // 9. Send data to EJS page
        res.render("admin/classWiseAttendanceReport", {
            classOptions,
            filters,
            students,
            presentStudents,
            absentStudents,
            isHoliday,
            searched,
            error,
            currentYear
        });

    } catch (error) {
        console.error("Attendance report error:", error);
        res.status(500).send("Unable to load attendance report.");
    }
};