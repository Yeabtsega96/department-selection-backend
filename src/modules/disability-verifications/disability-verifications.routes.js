
import { Router } from "express";

import {
  createDisabilityVerificationController,
  getDisabilityVerificationsController,
  getDisabilityVerificationByIdController,
  getStudentDisabilityVerificationController,
  updateDisabilityVerificationController,
  deleteDisabilityVerificationController,
} from "./disability-verifications.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

const router = Router();

router.use(requireAuth);

// Coordinator: create verification
router.post(
  "/",
  requireRole("COORDINATOR"),
  createDisabilityVerificationController
);

// ADMIN, COORDINATOR, SCIENTIFIC_DIRECTOR: view verifications
router.get(
  "/",
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  getDisabilityVerificationsController
);

// Get verification by student ID
router.get(
  "/student/:studentId",
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  getStudentDisabilityVerificationController
);

// Get verification by verification ID
router.get(
  "/:id",
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  getDisabilityVerificationByIdController
);

// Coordinator: update verification
router.patch(
  "/:id",
  requireRole("COORDINATOR"),
  updateDisabilityVerificationController
);

// ADMIN: delete verification
router.delete(
  "/:id",
  requireRole("COORDINATOR"),
  deleteDisabilityVerificationController
);

export default router;
