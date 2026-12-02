import { Router } from "express";

import {requireAuth} from "../../middlewares/auth.middleware.js";
import { requireRole } from "../../middlewares/role.middleware.js";

import { 
    createStudentAcademicRecordController, 
    getStudentAcademicRecordsController, 
    getStudentAcademicRecordByIdController, 
    updateStudentAcademicRecordController, 
    getStudentAcademicRecordCorrectionsController,
} from "./student-academic-records.controller.js";



const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.post("/", createStudentAcademicRecordController);
router.get("/", getStudentAcademicRecordsController);
router.get("/:id", getStudentAcademicRecordByIdController);
router.put("/:id", updateStudentAcademicRecordController);
router.get("/:id/corrections", getStudentAcademicRecordCorrectionsController);





export default router;