import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes.js";
import noteRoutes from "./routes/note.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Secure Notes API is running",
    });
});


// ________ Routes ___________________

app.use("/api/auth", authRoutes);

app.use("/api/notes", noteRoutes);

app.use("/api/admin", adminRoutes);

export default app;