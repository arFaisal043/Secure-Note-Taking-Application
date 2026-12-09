import mongoose, { Schema, Document, Types } from "mongoose";

export interface IPost extends Document {
  userId: Types.ObjectId;
  title: string;
  content: string;
  createdAt: Date;
}

const postSchema = new Schema<IPost>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        content: {
            type: String,
            required: true,
        },
    },
    { timestamps: true }
);

// Index
postSchema.index({ userId: 1 });

const Post = mongoose.model<IPost>("Post", postSchema);

export default Post;