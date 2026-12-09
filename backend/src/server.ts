import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import connectDB from "./config/db.js";
import User from "./models/user.model.js";
import Note from "./models/note.model.js";
import Post from "./models/post.model.js";

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
    await connectDB();

    await Promise.all([
        User.createCollection(),
        Note.createCollection(),
        Post.createCollection(),
    ]);

    await Promise.all([
        User.createIndexes(),
        Note.createIndexes(),
        Post.createIndexes(),
    ]);

    app.listen(PORT, () => {
        console.log(`Server running on port http://localhost:${PORT}`);
    });
};

startServer();