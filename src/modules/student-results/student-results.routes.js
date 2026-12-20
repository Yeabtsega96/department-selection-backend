
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js"
import { requireRole } from "../../middleware/role.middleware.js";

import {
  getMyPublishedAllocationController,
  getMyAllocationResultDetailsController,
  getMyAllocationHistoryController,
} from "./student-results.controller.js";

const router = Router();



router.use(requireAuth);
router.use(requireRole("STUDENT"));


// Get student's latest published allocation result
router.get(
  "/my",
  getMyPublishedAllocationController
);

// Get student's published allocation result details
router.get(
  "/my/details",
  getMyAllocationResultDetailsController
);

// Get student's published allocation history
router.get(
  "/my/history",
  getMyAllocationHistoryController
);

export default router;
