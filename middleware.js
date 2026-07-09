const Listing = require("./models/listing");
const Review = require("./models/review");

// Check if user is logged in
module.exports.isLoggedin = (req, res, next) => {
  if (!req.isAuthenticated()) {
    // Save the URL user was trying to access
    req.session.redirectUrl = req.originalUrl;

    req.flash("error", "You must be logged in first!");
    return res.redirect("/login");
  }

  next();
};

// Save redirect URL after successful login
module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

// Check if logged-in user is the owner of the listing
module.exports.isOwner = async (req, res, next) => {
  let { id } = req.params;

  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }

  if (!listing.owner.equals(req.user._id)) {
    req.flash("error", "Access denied!");
    return res.redirect(`/listings/${id}`);
  }

  next();
};

// Check if logged-in user is the author of the review
module.exports.isReviewAuthor = async (req, res, next) => {
  let { id, reviewId } = req.params;

  const review = await Review.findById(reviewId);

  if (!review) {
    req.flash("error", "Review not found!");
    return res.redirect(`/listings/${id}`);
  }

  if (!review.author.equals(req.user._id)) {
    req.flash("error", "Access denied!");
    return res.redirect(`/listings/${id}`);
  }

  next();
};