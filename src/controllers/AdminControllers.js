const bcrypt = require("bcrypt");
const Admin = require("../Models/Admin.js");
const Student=require("../Models/Student.js")
const Receipt=require("../Models/Receipt.js")


// ========================================
// SHOW AUTH PAGE
// ========================================

exports.showAuthPage = (req, res) => {

    if (req.session.adminId) {
        return res.redirect("/dashboard");
    }

    res.render("admin/auth", {
        error: null,
        success: null,
        activeTab: "login"
    });
};


// ========================================
// REGISTER ADMIN
// ========================================

exports.registerAdmin = async (req, res) => {

    try {

        const { name, email, password, confirmPassword } = req.body;


        // Check required fields
        if (!name || !email || !password || !confirmPassword) {

            return res.render("admin/auth", {
                error: "All fields are required.",
                success: null,
                activeTab: "register"
            });

        }


        // Check password
        if (password !== confirmPassword) {

            return res.render("admin/auth", {
                error: "Passwords do not match.",
                success: null,
                activeTab: "register"
            });

        }


        // Password length
        if (password.length < 8) {

            return res.render("admin/auth", {
                error: "Password must contain at least 8 characters.",
                success: null,
                activeTab: "register"
            });

        }


        // Check whether an admin already exists
        const existingAdmin = await Admin.findOne({});

        if (existingAdmin) {

            return res.render("admin/auth", {
                error: "Admin registration is already closed.",
                success: null,
                activeTab: "register"
            });

        }


        // Check email
        const existingEmail = await Admin.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingEmail) {

            return res.render("admin/auth", {
                error: "This email is already registered.",
                success: null,
                activeTab: "register"
            });

        }


        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);


        // Create admin
        const admin = await Admin.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword
        });

        return res.render("admin/auth", {
            error: null,
            success: "Admin account created successfully. You can now login.",
            activeTab: "login"
        });

    } catch (error) {

        console.error("Admin registration error:", error);

        return res.render("admin/auth", {
            error: "Something went wrong. Please try again.",
            success: null,
            activeTab: "register"
        });
    }
};


// ========================================
// LOGIN ADMIN
// ========================================

exports.loginAdmin = async (req, res) => {

    try {

        const { email, password } = req.body;
        if (!email || !password) {

            return res.render("admin/auth", {
                error: "Email and password are required.",
                success: null,
                activeTab: "login"
            });

        }

        // Find admin
        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        });
        if (!admin) {

            return res.render("admin/auth", {
                error: "Invalid email or password.",
                success: null,
                activeTab: "login"
            });

        }


        // Compare password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordCorrect) {

            return res.render("admin/auth", {
                error: "Invalid email or password.",
                success: null,
                activeTab: "login"
            });

        }


        // Create session
        req.session.adminId = admin._id.toString();
        req.session.adminName = admin.name;
        req.session.adminEmail = admin.email;

        res.redirect("/dashboard");

    } catch (error) {

        console.error("Admin login error:", error);

        res.render("admin/auth", {
            error: "Something went wrong. Please try again.",
            success: null,
            activeTab: "login"
        });
    }
};





// ========================================
// LOGOUT
// ========================================

exports.logoutAdmin = (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            console.error("Logout error:", error);
        }

        res.redirect("/auth");
    });
};



// =====================================================
// ADMIN DASHBOARD
// =====================================================

exports.admindashboard = async (req, res) => {

    try {

        // ========================================
        // STUDENT COUNT
        // ========================================

        const student =
            await Student.countDocuments();



        // ========================================
        // DATE SETUP
        // ========================================

        const now =
            new Date();


        const startOfMonth =
            new Date(
                now.getFullYear(),
                now.getMonth(),
                1
            );


        const startOfNextMonth =
            new Date(
                now.getFullYear(),
                now.getMonth() + 1,
                1
            );



        // ========================================
        // CURRENT MONTH PAYMENT COUNT
        // ========================================

        const monthlyPaymentResult =
            await Receipt.aggregate([

                {
                    $match: {

                        type: "fee",

                        paymentDate: {

                            $gte:
                                startOfMonth,

                            $lt:
                                startOfNextMonth

                        }

                    }

                },

                {
                    $group: {

                        _id: null,

                        total: {
                            $sum: "$amount"
                        },

                        count: {
                            $sum: 1
                        }

                    }

                }

            ]);


        const currentMonthlyFee =
            monthlyPaymentResult[0]?.total || 0;


        const currentMonthlyPaymentCount =
            monthlyPaymentResult[0]?.count || 0;



        // ========================================
        // YEARLY TOTAL
        //
        // ALL FEE RECEIPTS
        // JANUARY TO DECEMBER
        // ========================================

        const yearlyFeeResult =
            await Receipt.aggregate([

                {
                    $match: {

                        type: "fee"

                    }

                },

                {
                    $group: {

                        _id: null,

                        total: {
                            $sum: "$amount"
                        },

                        count: {
                            $sum: 1
                        }

                    }

                }

            ]);


        const yearlyFee =
            yearlyFeeResult[0]?.total || 0;


        const yearlyPaymentCount =
            yearlyFeeResult[0]?.count || 0;



        // ========================================
        // RECENT STUDENTS
        // ========================================

        const recentInquiries =
            await Student.find()
                .sort({
                    createdAt: -1
                })
                .limit(5);



        // ========================================
        // DASHBOARD STATS
        // ========================================

        const stats = {

            student,

            currentMonthlyFee,

            currentMonthlyPaymentCount,

            yearlyFee,

            yearlyPaymentCount,

            projects: 0,

            clients: 0,

            inquiries: 0,

            newInquiries: 0

        };



        // ========================================
        // ADMIN SESSION
        // ========================================

        const admin = {

            name:
                req.session.adminName ||
                "Admin",

            email:
                req.session.adminEmail ||
                ""

        };



        // ========================================
        // RENDER DASHBOARD
        // ========================================

        res.render(
            "admin/dashboard",
            {

                admin,

                stats,

                recentInquiries

            }
        );


    } catch (error) {

        console.error(
            "Admin Dashboard Error:",
            error
        );


        res.status(500).send(
            "Server Error"
        );

    }

};



// =====================================================
// MONTHLY COLLECTION SEARCH
// =====================================================

exports.getCollection = async (req, res) => {

    try {
        const month =
            Number(req.query.month);



        // =========================================
        // VALIDATE MONTH
        // =========================================

        if (
            !month ||
            month < 1 ||
            month > 12
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid month."

            });

        }



        // =========================================
        // MONTH NAMES
        // =========================================

        const monthNames = [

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



        const selectedMonth =
            monthNames[month - 1];

        // =========================================
        // FIND FEE RECEIPTS
        // =========================================

        const receipts =
            await Receipt.find({

                type: "fee"

            }).select(
                "receiptNo studentID amount month paymentDate"
            );



        // =========================================
        // FILTER MONTH
        // =========================================

        const matchingReceipts =
            receipts.filter(
                receipt => {

                    if (!receipt.month) {

                        return false;

                    }


                    return (

                        receipt.month
                            .toString()
                            .trim()
                            .toLowerCase() ===
                        selectedMonth

                    );

                }
            );



        // =========================================
        // CALCULATE COLLECTION
        // =========================================

        const collection =
            matchingReceipts.reduce(
                (
                    total,
                    receipt
                ) => {

                    return (

                        total +
                        Number(
                            receipt.amount || 0
                        )

                    );

                },
                0
            );



        const paymentCount =
            matchingReceipts.length;





   



        // =========================================
        // RESPONSE
        // =========================================

        return res.json({

            success: true,

            collection,

            paymentCount,

            month

        });


    } catch (error) {

        console.error(
            "GET MONTHLY COLLECTION ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                error.message ||
                "Unable to load monthly collection."

        });

    }

};



// =====================================================
// YEARLY COLLECTION SEARCH
// =====================================================
//
// IMPORTANT:
//
// There is NO year filter here.
//
// This calculates the complete collection
// from ALL fee receipts.
//
// January
// + February
// + March
// + ...
// + December
//
// =====================================================

exports.getYearlyCollection = async (req, res) => {

    try {

        const year = Number(req.query.year);


        if (!year || year < 2000 || year > 2100) {

            return res.status(400).json({
                success: false,
                message: "Invalid year."
            });

        }


        const startOfYear = new Date(
            year,
            0,
            1
        );


        const startOfNextYear = new Date(
            year + 1,
            0,
            1
        );


        const result = await Receipt.aggregate([

            {
                $match: {

                    type: "fee",

                    paymentDate: {
                        $gte: startOfYear,
                        $lt: startOfNextYear
                    }

                }
            },

            {
                $group: {

                    _id: null,

                    total: {
                        $sum: "$amount"
                    },

                    count: {
                        $sum: 1
                    }

                }
            }

        ]);


        const collection =
            result[0]?.total || 0;


        const paymentCount =
            result[0]?.count || 0;


        return res.json({

            success: true,

            collection,

            paymentCount,

            year

        });


    } catch (error) {

        console.error(
            "YEARLY COLLECTION ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                error.message ||
                "Unable to load yearly collection."

        });

    }

};


// Here is change password controllers


// GET: Open change password page
exports.getChangePassword = (req, res) => {
    res.render("admin/changePassword", {
        error: "",
        success: ""
    });
};

// POST: Change admin password
exports.postChangePassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        // Check empty fields
        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).render("admin/changePassword", {
                error: "Please fill in all fields.",
                success: ""
            });
        }

        // Check new password length
        if (newPassword.length < 8) {
            return res.status(400).render("admin/changePassword", {
                error: "New password must be at least 8 characters.",
                success: ""
            });
        }

        // Check password confirmation
        if (newPassword !== confirmPassword) {
            return res.status(400).render("admin/changePassword", {
                error: "New password and confirm password do not match.",
                success: ""
            });
        }

        // Find the logged-in admin.
        // Change adminId if your login uses a different session key.
        const adminId =
            req.session.adminId ||
            req.session.admin?._id ||
            req.session.admin?.id;

        if (!adminId) {
            return res.status(401).send("Please log in again.");
        }

        const admin = await Admin.findById(adminId);

        if (!admin) {
            return res.status(404).render("admin/changePassword", {
                error: "Admin account not found.",
                success: ""
            });
        }

        // Verify current password
        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            admin.password
        );

        if (!isPasswordCorrect) {
            return res.status(400).render("admin/changePassword", {
                error: "Your current password is incorrect.",
                success: ""
            });
        }

        // Prevent reusing the same password
        if (currentPassword === newPassword) {
            return res.status(400).render("admin/changePassword", {
                error: "New password must be different from the current password.",
                success: ""
            });
        }

        // Hash and save the new password
        admin.password = await bcrypt.hash(newPassword, 12);
        await admin.save();

        return res.render("admin/changePassword", {
            error: "",
            success: "Password changed successfully!"
        });

    } catch (error) {
        console.error("Change password error:", error);

        return res.status(500).render("admin/changePassword", {
            error: "Something went wrong. Please try again.",
            success: ""
        });
    }
};