import { Router } from "express";
import {register,login,demoLogin,getMe} from "../controllers/auth.controller.js";
import {registerSchema,loginSchema,demoLoginSchema} from "../validations/auth.validation.js";
import validate from "../middlewares/validate.middleware.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/demo-login", validate(demoLoginSchema), demoLogin);
router.get("/me", protect, getMe);

export default router;