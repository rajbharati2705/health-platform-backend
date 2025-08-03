import express from "express";
import authRoutes from "./routes/index";
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/api/v1", authRoutes);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
