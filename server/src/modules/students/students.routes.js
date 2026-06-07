import { Router } from "express";
import { authRequired } from "../../shared/middleware/authRequired.js";
import { validate } from "../../shared/middleware/validate.js";
import { deleteStudentRecord, getStudents, postStudent, putStudent } from "./students.controller.js";
import { createStudentSchema, deleteStudentSchema, updateStudentSchema } from "./students.validation.js";

const router = Router({ mergeParams: true });

router.use(authRequired);
router.get("/", validate(createStudentSchema.pick({ params: true })), getStudents);
router.post("/", validate(createStudentSchema), postStudent);
router.put("/:studentId", validate(updateStudentSchema), putStudent);
router.delete("/:studentId", validate(deleteStudentSchema), deleteStudentRecord);

export default router;
