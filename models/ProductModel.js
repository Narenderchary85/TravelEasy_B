import mongoose from "mongoose";

const slotSchema = new mongoose.Schema({
  time: { type: String, required: true },         
  availableSeats: { type: Number, default: 0 },    
  totalSeats: { type: Number, default: 10 }        
});

const dateSchema = new mongoose.Schema({
  date: { type: Date, required: true },           
  slots: [slotSchema]                      
});

const expSchema = new mongoose.Schema({
  expname: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String },
  add: { type: String },
  dates: [dateSchema]                         
});

const ExpModel = mongoose.model("Productschemas", expSchema);
export default ExpModel;
