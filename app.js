require("dotenv").config();
const express = require("express");
const app = express();
const port = 8080;
const path = require("path");
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
//authentication 
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js")

const ExpressError = require("./utils/ExpressError.js");
const { listingSchema , reviewSchema } = require("./schema.js");


const listingRouter = require("./routes/listing.js");
const reviewRouter =  require("./routes/review.js");
const userRouter = require("./routes/user.js")

const dbUrl = process.env.ATLASDB_URL;
const secret = process.env.SECRET;


main()
  .then(() => {
    console.log("Database connected");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(dbUrl);
}

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));


const store = MongoStore.create({
  mongoUrl: dbUrl,
  touchAfter: 24 * 3600,
});


store.on("error", function (e) {
  console.log("SESSION STORE ERROR", e);
});



const sessionOptions = {
  store,
  secret: secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

app.use(session(sessionOptions));

// Home Route
app.get("/", (req, res) => {
  res.send("This is Home Route");
});

app.use(session(sessionOptions)); // its gives session id
app.use(flash()); // phle aaygea before routes 

//we need session 
//to passport used after this 
//authentication
app.use(passport.initialize());//middleware to intilizes 
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


//middleware
app.use((req , res, next)=>{
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.curruser =  req.user;
  next();
})


app.use("/listings" , listingRouter);
app.use("/listings/:id/reviews" , reviewRouter);
app.use("/" , userRouter);

// ======================================
// 404 Route
// ======================================
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});

// ======================================
// Error Handling Middleware
// ======================================
app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something Went Wrong!" } = err;

  res.status(statusCode).render("error.ejs", {
    err,
  });
});

// Server
app.listen(port, () => {
  console.log(`Server started on port ${port}`);
});


