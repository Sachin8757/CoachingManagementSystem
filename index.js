require("dotenv").config();
const express=require("express")
const app =express();
const dbconnection=require("./src/config/db.js")
dbconnection();
const Port=process.env.Port;
const AdminRoutes=require("./src/routes/AdminRoutes.js") // require admin routes from routes folder
const AdmissionRoutes=require("./src/routes/AdmissionRoutes.js") // reqire admission routes from routes folder
const path = require("path");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const AttendanceRoutes=require("./src/routes/AttendanceRoutes.js")



// ==============================
// SESSION
// ==============================

app.set("trust proxy", 1);

app.use(
    session({
        secret: process.env.SESSION_SECRET,

        resave: false,

        saveUninitialized: false,

        store: MongoStore.create({
            mongoUrl: process.env.MONGO_URI
        }),

        cookie: {
            httpOnly: true,

            secure: process.env.NODE_ENV === "production",

            sameSite: "lax",

            maxAge: 1000 * 60 * 60 * 24
        }
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// ==============================
// VIEW ENGINE
// ==============================

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({extended: true}));
// app.use(AdminRoutes) // access Admin routes form routes/adminRoutes.js
// app.use(AdmissionRoutes) // access Admin routes form routes/Admission.js
// app.use(AttendanceRoutes)// access Attendance routes 
app.use((req, res) => {
    res.status(404).render("error.ejs");
});




app.listen(Port,(req,res)=>{
    console.log(`Server Running on ${Port}`)
})
