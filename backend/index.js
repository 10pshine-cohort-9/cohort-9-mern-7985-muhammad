import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();  

const PORT = process.env.PORT || 5000;

app.get("/api/health",(req,res)=>{
    res.status(200).json({
        success:true,
        message:"server is running"
    });
});


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
})