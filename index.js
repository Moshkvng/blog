import express from "express";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import multer from "multer";

const app = express();

app.use(express.json({ limit: "1mb"}));
app.use(express.urlencoded({extended: true}));

//Routes

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Blog API is running"
    })
})


app.get("/test", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is responding!"
    });
});

app.use("/api/auth", authRoutes) //http://localhost:5000/api/auth/register
app.use("/api/user", userRoutes) //http://localhost:5000/api/user/me

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

// Global error handler

app.use((error, req, res, next) => {
    console.error("Application Error:", error);

    // multer specific errors
    if(error instanceof multer.MulterError) {
        const messages = {
            LIMIT_FILE_SIZE: "Uploaded file too larege",
            LIMIT_FILE_COUNT: "Too many files uploaded",
            LIMIT_UNEXPECTED_FILE: "Unexpected file field or too many file",
        };

        return res.status(400).json({
        success: false,
        message: message[error.code] || error.message,
    });
    }

    if (error.message === "Only JPEG, PNG, webp, and JPG are allowed!"){
        return res.status(400).json({
        success: false,
        message: error.message,
        });
    }

    if (error instanceof SyntaxError && error.status === 400 && "body" in error){
        return res.status(400).json({
        success: false,
        message: "error.message"
        });
    }

    
    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode && error.statusCode < 500
        ? error.message
        : "Internal server error"
   });
    
});


//Start server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(env.port, () => {
            console.log (
                `✅ Server running on http://localhost:${env.port}`
            );
        });
    } catch (error) {
        console.error ("❌ Application startup failed:", error.message);
        process.exit(1);
    }
};

startServer();