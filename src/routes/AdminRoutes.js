const express = require("express");

const router = express.Router();

const adminController = require("../controllers/AdminControllers.js");

const adminAuth = require("../middleware/adminAuth.js");

const rateLimit = require("express-rate-limit");

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: "Too many login attempts. Try again later."
});


// ==============================
// AUTH
// ==============================
router.get("/",(req,res)=>{res.redirect("/dashboard")})

router.get("/auth", adminController.showAuthPage);

router.post("/register", adminController.registerAdmin);

router.post("/login",loginLimiter, adminController.loginAdmin);
// it's help to change password
router.get("/changePassword",adminAuth,adminController.getChangePassword)
router.post( "/admin/change-password",adminAuth,adminController.postChangePassword);

router.get("/logout", adminController.logoutAdmin);


// ==============================
// these route help to show monthly and yearly payment collection
// ==============================

router.get("/dashboard",adminAuth,adminController.admindashboard);

router.get("/dashboard/collection",adminAuth,adminController.getCollection);

router.get("/dashboard/yearly-collection",adminAuth,adminController.getYearlyCollection);


module.exports = router;