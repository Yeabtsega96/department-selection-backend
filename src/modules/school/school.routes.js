import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js"
import {
  createSchoolController,
  getSchoolsController,
  getSchoolByIdController,
  updateSchoolController,
  updateSchoolStatusController,
  deleteSchoolController,
} from "./school.controller.js";

const router = Router();

router.use(requireAuth);

router.post("/",requireRole("ADMIN"), createSchoolController);
router.get("/", getSchoolsController);
router.get("/:id", getSchoolByIdController);
router.patch("/:id",requireRole("ADMIN"), updateSchoolController);
router.patch("/:id/status",requireRole("ADMIN"), updateSchoolStatusController);
router.delete("/:id",requireRole("ADMIN"), deleteSchoolController);

export default router;