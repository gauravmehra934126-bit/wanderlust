const express = require("express");

const router = express.Router({ mergeParams: true }); // why analysis this 

const wrapAsync = require("../utils/wrapasync.js");
const { reviewSchema } = require("../schema.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");
const { isLoggedin ,isReviewAuthor } = require("../middleware.js");


const validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);

    if (error) {
        let errMsg = error.details.map((el) => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    next();
};


//reviews
router.post("/" ,
     isLoggedin ,
     validateReview ,
      wrapAsync(async(req , res)=>{
    let listing = await Listing.findById(req.params.id)

    let newReview = new Review(req.body.review);

    listing.reviews.push(newReview);

    newReview.author = req.user._id;
    //save in database 
    await newReview.save();
    await listing.save();
     req.flash("success" , "Review Added!");
    res.redirect(`/listings/${listing._id}`);
}))

//delete review route 
router.delete(
    "/:reviewId",
     isLoggedin ,
     //its should be author
     isReviewAuthor,
    wrapAsync(async (req, res) => {
        let { id, reviewId } = req.params;

        await Listing.findByIdAndUpdate(id, {
            $pull: { reviews: reviewId }
        });

        await Review.findByIdAndDelete(reviewId);
         req.flash("success" , "Deleted");
        res.redirect(`/listings/${id}`);
    })
);

module.exports = router;