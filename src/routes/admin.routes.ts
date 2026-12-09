
import { Router } from "express";
import {
  createUser,
  getAllUsers,
  updateUser,
  deleteUser,
} from "../controllers/admin.controller.js";

import { protect } from "../middlewares/auth.middleware.js";
import adminOnly from "../middlewares/admin.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
  createUserSchema,
  updateUserSchema,
} from "../validations/admin.validation.js";

const router = Router();

router.use(protect, adminOnly);

router.post("/users", validate(createUserSchema), createUser);
router.get("/users", getAllUsers);
router.patch("/users/:id", validate(updateUserSchema), updateUser);
router.delete("/users/:id", deleteUser);

export default router;
