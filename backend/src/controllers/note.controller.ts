import { RequestHandler } from "express";
import mongoose from "mongoose";
import Note from "../models/note.model.js";

export const createNote: RequestHandler = async (req, res) => {
  try {
    const note = await Note.create({
      userId: req.user!._id,
      title: req.body.title,
      content: req.body.content,
    });

    return res.status(201).json({
      success: true,
      note,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create note",
    });
  }
};

export const getMyNotes: RequestHandler = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const [notes, total] = await Promise.all([
      Note.find({ userId: req.user!._id })
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),

      Note.countDocuments({ userId: req.user!._id }),
    ]);

    return res.status(200).json({
      success: true,
      notes,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch notes",
    });
  }
};

export const updateNote: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
      });
    }

    const note = await Note.findOneAndUpdate(
      { _id: id, userId: req.user!._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    return res.status(200).json({
      success: true,
      note,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update note",
    });
  }
};

export const deleteNote: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
      });
    }

    const note = await Note.findOneAndDelete({
      _id: id,
      userId: req.user!._id,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Note deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete note",
    });
  }
};