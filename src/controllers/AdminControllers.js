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


        console.log("Admin created:", admin.email);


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
        console.log(req.body)
        if (!email || !password) {

            return res.render("admin/auth", {
                error: "Email and password are required.",
                success: null,
                activeTab: "login"
            });

        }

        console.log("1 part pass")

        // Find admin
        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        });

        console.log("2 part pass")

        if (!admin) {

            return res.render("admin/auth", {
                error: "Invalid email or password.",
                success: null,
                activeTab: "login"
            });

        }

        console.log("3 part pass")
        // Compare password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            admin.password
        );

        console.log("4 part pass")
        if (!isPasswordCorrect) {

            return res.render("admin/auth", {
                error: "Invalid email or password.",
                success: null,
                activeTab: "login"
            });

        }

        console.log("5 part pass")
        // Create session
        req.session.adminId = admin._id.toString();
        req.session.adminName = admin.name;
        req.session.adminEmail = admin.email;


        console.log("Admin logged in:", admin.email);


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


// ========================================
// DASHBOARD
// ========================================


exports.admindashboard = async (req, res) => {

    try {

        // ========================================
        // STUDENT COUNT
        // ========================================

        const student = await Student.countDocuments();

        // ========================================
        // DATE SETUP
        // ========================================

        const now = new Date();

        // Start of current month
        const startOfMonth = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        );

        // Start of next month
        const startOfNextMonth = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            1
        );


        // Start of current year
        const startOfYear = new Date(
            now.getFullYear(),
            0,
            1
        );

        // Start of next year
        const startOfNextYear = new Date(
            now.getFullYear() + 1,
            0,
            1
        );


        // ========================================
        // CURRENT MONTH FEE
        // ========================================

        const monthlyFeeResult = await Receipt.aggregate([

            {
                $match: {
                    paymentDate: {
                        $gte: startOfMonth,
                        $lt: startOfNextMonth
                    },

                    type: "monthly"
                }
            },

            {
                $group: {
                    _id: null,

                    total: {
                        $sum: "$amount"
                    }
                }
            }

        ]);


        const currentMonthlyFee =
            monthlyFeeResult[0]?.total || 0;


        // ========================================
        // YEARLY FEE
        // ========================================

        const yearlyFeeResult = await Receipt.aggregate([

            {
                $match: {
                    paymentDate: {
                        $gte: startOfYear,
                        $lt: startOfNextYear
                    },

                    type: "monthly"
                }
            },

            {
                $group: {
                    _id: null,

                    total: {
                        $sum: "$amount"
                    }
                }
            }

        ]);


        const yearlyFee =
            yearlyFeeResult[0]?.total || 0;

        // ========================================
        // TODAY
        // ========================================

        const startOfToday = new Date();

        startOfToday.setHours(
            0,
            0,
            0,
            0
        );
        
        // ========================================
        // RECENT INQUIRIES
        // ========================================

        const recentInquiries =await Student.find().limit(5);
        
        // ========================================
        // DASHBOARD STATS
        // ========================================

        const stats = {

            student,

            currentMonthlyFee,

            yearlyFee

        };


        // ========================================
        // RENDER
        // ========================================

        res.render(
            "admin/dashboard",
            {
                admin: req.session.admin,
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




