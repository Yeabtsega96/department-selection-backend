
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";

import {
  getMyProfileController,
  changeInitialPasswordController,
} from "./users.controller.js";

const router = Router();

// All Users module endpoints require authentication.
router.use(requireAuth);



router.get("/me", getMyProfileController);


router.post(
  "/me/change-initial-password",
  changeInitialPasswordController
);

export default router;
