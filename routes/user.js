const express = require("express");
const router = express.Router();
const User =  require("../models/user.js");
const wrapasync = require("../utils/wrapasync.js");
const review = require("../models/review.js");
const passport = require("passport");
const {saveRedirectUrl} = require("../middleware.js");


//sign up
router.get("/signup" , (req,res)=>{
    res.render("users/signup.ejs");
});
 
router.post("/signup" , wrapasync(async(req , res ,next)=>{
 try{
    let {username , email, password} = req.body;
    const newUser = new User({email , username});

    const registeruser = await User.register(newUser , password);//password register me dalte hai
    //jese he store huwa database me automatically login kr do  //using req.login() method 
    req.login(registeruser , (err)=>{
      if(err){
        return next(err);
      }
        req.flash("success" , "Welcome to Wanderlust");
        res.redirect("/listings");
    })
  }
 catch(err){
   req.flash("error" , err.message);
   res.redirect("/signup");
 }
}));


//login 
router.get("/login" ,(req, res)=>{
 res.render("users/login.ejs"); 
})

router.post("/login" , saveRedirectUrl , passport.authenticate("local" , {failureRedirect : '/login' , failureFlash :true}) , async(req , res)=>{
 //authentication //using passport middleware ->passport.authenticate() //failureflash = if any faliure to authenticate flash show with message authenticate means matches the username ans password
 req.flash("success" , "welcome to Wanderlust");
 let redirectUrl = res.locals.redirectUrl || "/listings";
 res.redirect(redirectUrl);
})


//log out 
router.get("/logout" , (req , res, next)=>{
    req.logout((err)=>{ // this function from passport //has a callback parameter 
      if(err){
        return next(err);// error middleware executed
      }
      req.flash("success" , "Log out successfully");
      res.redirect("/listings");
    })
})

module.exports = router;