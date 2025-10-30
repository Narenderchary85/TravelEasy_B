import express from "express";
import multer from "multer";
import path from "path";
import ExpModel from "../models/ProductModel.js";
import { fileURLToPath } from "url";
import fs from "fs";
import BookingModel from "../models/Booking.js";

const router=express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadPath = path.join(__dirname, 'upload');
      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }  
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + path.extname(file.originalname));
    },
  });
  

const upload = multer({ storage });


router.post("/addexp",upload.single("image"),async(req,res)=>{
    try{
        const {expname,description,price,add}=req.body;
        const newExp=new ExpModel({
            expname,
            description,
            price,
            image:req.file.filename,
            add
        });
        await newExp.save();
        res.status(201).json({message:"Experience added successfully"});
    }catch(err){
        res.status(500).json({message:err.message});
    }
});

router.get("/allexp",async(req,res)=>{
    try{
        const exps=await ExpModel.find();   
        res.status(200).json(exps);
    }catch(err){
        res.status(500).json({message:err.message});
    }
});

router.get("/expcard/:id",async(req,res)=>{
  try{
      const {id}=req.params;
      const exps=await ExpModel.findOne({_id:id});   
      res.status(200).json(exps);
  }catch(err){
      res.status(500).json({message:err.message});
  }
});

router.put("/updateSlots/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { date, slots } = req.body; 
  
      if (!date || !slots || !Array.isArray(slots)) {
        return res.status(400).json({ message: "Date and slots are required" });
      }
  
      const experience = await ExpModel.findById(id);
      if (!experience) {
        return res.status(404).json({ message: "Experience not found" });
      }

      const existingDate = experience.dates.find(
        (d) => d.date.toISOString().split("T")[0] === new Date(date).toISOString().split("T")[0]
      );
  
      if (existingDate) {
        slots.forEach((newSlot) => {
          const existingSlot = existingDate.slots.find((s) => s.time === newSlot.time);
          if (existingSlot) {
            existingSlot.availableSeats = newSlot.availableSeats ?? existingSlot.availableSeats;
            existingSlot.totalSeats = newSlot.totalSeats ?? existingSlot.totalSeats;
          } else {
            existingDate.slots.push(newSlot);
          }
        });
      } else {
        experience.dates.push({
          date: new Date(date),
          slots,
        });
      }
  
      await experience.save();
      res.json({ message: "Slots updated successfully", experience });
  
    } catch (err) {
      console.error("Error updating slots:", err);
      res.status(500).json({ message: "Server error", error: err.message });
    }
  });
  
  router.post("/book", async (req, res) => {
    try {
      const { experienceId, userName, userEmail, promoCode, date, slotTime } = req.body;
  
      if (!experienceId || !userName || !userEmail || !date || !slotTime) {
        return res.status(400).json({ message: "All fields are required" });
      }
  
      const experience = await ExpModel.findById(experienceId);
  
      if (!experience) {
        return res.status(404).json({ message: "Experience not found" });
      }

      const selectedDate = experience.dates.find(
        (d) => d.date.toISOString().split("T")[0] === new Date(date).toISOString().split("T")[0]
      );
  
      if (!selectedDate) {
        return res.status(404).json({ message: "Date not available" });
      }

      const selectedSlot = selectedDate.slots.find((s) => s.time === slotTime);
  
      if (!selectedSlot) {
        return res.status(404).json({ message: "Slot not found" });
      }
  
      if (selectedSlot.availableSeats <= 0) {
        return res.status(400).json({ message: "Slot is sold out" });
      }
  
      selectedSlot.availableSeats -= 1;

      await experience.save();
  
      let finalPrice = experience.price;
      if (promoCode === "IKIFIRST") {
        finalPrice = finalPrice * 0.9; 
      }
  
      const newBooking = new BookingModel({
        userName,
        userEmail,
        promoCode,
        experienceId,
        date,
        slotTime,
        pricePaid: finalPrice,
      });
  
      await newBooking.save();
  
      res.status(200).json({
        message: "Booking successful!",
        booking: newBooking,
      });
    } catch (error) {
      console.error("Error booking experience:", error);
      res.status(500).json({ message: "Internal server error", error });
    }
  });

export default router;