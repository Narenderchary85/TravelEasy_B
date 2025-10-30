import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  promoCode: { type: String },

  experienceId: {
    type: String,
    ref: "Productschemas", 
    required: true,
  },

  date: { type: Date, required: true },
  slotTime: { type: String, required: true },

  pricePaid: { type: Number, required: true },

  createdAt: { type: Date, default: Date.now },
});

const BookingModel = mongoose.model("Booking", bookingSchema);
export default BookingModel;
