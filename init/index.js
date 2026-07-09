const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing");
main().then(()=>{
  console.log("database connected");
})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");

}

const initDB  = async () => {
  await Listing.deleteMany({});
  // intilize the owener 
  initData.data = initData.data.map((obj)=>({ ...obj , owner : "6a4e335ba8cf450f81e9921a"}))
  await Listing.insertMany(initData.data);
  console.log("data saved")
}
initDB();