const express = require("express");

const router = express.Router();

const adminController = require("../controllers/AdminControllers.js");

const adminAuth = require("../middleware/adminAuth.js");


// ==============================
// AUTH
// ==============================
router.get("/",(req,res)=>{
    res.redirect("/dashboard")
})

router.get("/auth", adminController.showAuthPage);

router.post("/register", adminController.registerAdmin);

router.post("/login", adminController.loginAdmin);

// ==============================
// PROTECTED ROUTES
// ==============================

router.get("/dashboard",adminAuth,adminController.admindashboard);

// ==============================
// LOGOUT
// ==============================

router.get("/logout", adminController.logoutAdmin);


module.exports = router;