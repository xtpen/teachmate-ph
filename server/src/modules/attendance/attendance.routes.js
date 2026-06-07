import { Router } from "express";
import { authRequired } from "../../shared/middleware/authRequired.js";
import { validate } from "../../shared/middleware/validate.js";
import { getClassAttendance, saveClassAttendance } from "./attendance.controller.js";
import { getAttendanceSchema, saveAttendanceSchema } from "./attendance.validation.js";

const router = Router({ mergeParams: true });

router.use(authRequired);
router.get("/", validate(getAttendanceSchema), getClassAttendance);
router.put("/", validate(saveAttendanceSchema), saveClassAttendance);

export default router;
