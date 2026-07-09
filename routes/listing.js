const express = require("express")

const router = express.Router();// router object 
const wrapAsync = require("../utils/wrapasync.js");
const { listingSchema , reviewSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const {isLoggedin , isOwner } = require("../middleware.js");
const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);

    if (error) {
        let errMsg = error.details.map((el) => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    next();
};
//for listing 

// ======================================
// INDEX ROUTE
// ======================================
router.get(
  "/",
  wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
  })
);

// ======================================
// NEW ROUTE
// ======================================
router.get("/new", isLoggedin , (req, res) => {
  res.render("listings/new.ejs");
});

// ======================================
// CREATE ROUTE
// ======================================
router.post( "/",   isLoggedin ,  validateListing, wrapAsync(async (req, res) => {
        const newListing = new Listing(req.body.listing);
        // Save logged-in user as owner
        newListing.owner = req.user._id; //by passport
        await newListing.save();
        req.flash("success" , "New Listing Created!");
        res.redirect("/listings");
    })
);

// ======================================
// SHOW ROUTE
// ======================================
router.get(
  "/:id",
  wrapAsync(async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id)
    .populate({ //nested populate
      path : "reviews",
      populate :{
        path : "author",
      },
    })
    .populate("owner");

    if (!listing) {
      req.flash("error" , "Listings does not exist");
      // throw new ExpressError(404, "Listing Not Found");
      return  res.redirect("/listings")
    }

    res.render("listings/show.ejs", { listing });
  })
);

// ======================================
// EDIT ROUTE
// ======================================
router.get(
  "/:id/edit",
  isLoggedin ,
  isOwner,
  wrapAsync(async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
      throw new ExpressError(404, "Listing Not Found");
    }
    req.flash("success" , " Listing Edit successfully");
    res.render("listings/edit.ejs", { listing });
  })
);

// ======================================
// UPDATE ROUTE
// ======================================
router.put("/:id", 
  isLoggedin ,
  isOwner,
  validateListing,
   wrapAsync(async (req, res) => {
         let {id} = req.params;
         await Listing.findByIdAndUpdate( id, { ...req.body.listing});
         req.flash("success" , "Listing updated");
        res.redirect(`/listings/${id}`);
    })
);

// ======================================
// DELETE ROUTE
// ======================================
router.delete(
  "/:id",
  isLoggedin ,
  isOwner,
  wrapAsync(async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findByIdAndDelete(id);

    if (!listing) {
      throw new ExpressError(404, "Listing Not Found");
    }
     req.flash("success" , "Listing Deleted!");
    res.redirect("/listings");
  })
);

module.exports = router;