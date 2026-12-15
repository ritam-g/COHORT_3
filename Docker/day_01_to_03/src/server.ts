
import express from "express";
import morgan from "morgan";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Docker + TypeScript server is running!",
  });
});
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "this is a health check endpoint",
    sucess: true
  });
});
app.get("/api/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "test endpoint  started      ",
    sucess: true
  });
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
