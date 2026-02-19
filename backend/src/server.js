import express from "express";
import cors from "cors";
import { ENV } from "./config/env.js";
const app = express();

app.use(cors({ origin: ENV.FRONTEND_URL }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Stempel API",
    endpoints: "/api/products, /api/messages",
  });
});

app.listen(ENV.PORT, () => {
  console.log("Server is running on port 3000");
});
