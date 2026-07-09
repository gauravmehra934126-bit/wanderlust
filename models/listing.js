const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const Review = require("./review.js")



const listingSchema = new Schema({
   title :{
    type : String,
    required :true
   } ,
   description : String,
   image: {
    type: String,
    default: "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
    set: (v) =>
        v === ""
            ? "https://images.unsplash.com/photo-1506744038136-46273834b3fb"
            : v,
    },
   price: Number , 
   location:String,
   country : String,

   //review array //one to many 
   reviews : [
    {
    type : Schema.Types.ObjectId, //stores object id 
    ref : "Review",
    }
   ] ,
   //owener
   owner : {
     type : Schema.Types.ObjectId,
     ref : "User"
   },

});


//mongoose middleware
listingSchema.post("findOneAndDelete" , async (listing)=> {
   if(listing){
     await Review.deleteMany({_id : {$in : listing.reviews}})
   }
})

const Listing = mongoose.model("Listing" , listingSchema);
module.exports = Listing;