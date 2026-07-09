const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose").default;
//schema 
const userSchema = new Schema({
    email: {
        type: String,
        required : true,
    }

});

//what about username and password
userSchema.plugin(passportLocalMongoose); // this function automatically created username(in the schema) , salting , hashing , hashpassword 

module.exports = mongoose.model("User" , userSchema);