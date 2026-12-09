import { Router } from "express";
import {
  createNote,
  getMyNotes,
  updateNote,
  deleteNote,
} from "../controllers/note.controller.js";

import { protect } from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createNoteSchema,
  updateNoteSchema,
} from "../validations/note.validation.js";

const router = Router();

router.use(protect);

router.post("/", validate(createNoteSchema), createNote);
router.get("/", getMyNotes);
router.patch("/:id", validate(updateNoteSchema), updateNote);
router.delete("/:id", deleteNote);

export default router;