import { Router } from "express";
import { authRequired } from "../../shared/middleware/authRequired.js";
import { validate } from "../../shared/middleware/validate.js";
import { classIdSchema, createClassSchema } from "./classes.validation.js";
import { getClass, getClasses, postClass } from "./classes.controller.js";

const router = Router();

router.use(authRequired);
router.get("/", getClasses);
router.post("/", validate(createClassSchema), postClass);
router.get("/:classId", validate(classIdSchema), getClass);

export default router;
