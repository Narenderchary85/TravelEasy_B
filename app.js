import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import ExpRoute from "./Routes/ExpRoute.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 1000;

dotenv.config();
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use('/upload', express.static(path.join(__dirname, 'Routes', 'upload')));

mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log('DB connected'))
  .catch(err => console.error(err));

app.use("/exp",ExpRoute);

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
  