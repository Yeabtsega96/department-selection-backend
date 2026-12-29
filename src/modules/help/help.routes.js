
import { Router } from "express";

import {
  createHelpCategoryController,
  getAllHelpCategoriesController,
  getHelpCategoryByIdController,
  updateHelpCategoryController,
  deleteHelpCategoryController,
  createHelpArticleController,
  getAllHelpArticlesController,
  getHelpArticleBySlugController,
  getHelpArticleByIdController,
  updateHelpArticleController,
  publishHelpArticleController,
  unpublishHelpArticleController,
  deleteHelpArticleController,
} from "./help.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

const router = Router();

// All Help & Guidelines endpoints require authentication.
router.use(requireAuth);

// --------------------------------------------------
// HELP CATEGORIES
// --------------------------------------------------

// ADMIN: Create category
router.post(
  "/categories",
  requireRole("ADMIN"),
  createHelpCategoryController
);

// All authenticated users: List active categories
router.get(
  "/categories",
  getAllHelpCategoriesController
);

// All authenticated users: Get category by ID
router.get(
  "/categories/:categoryId",
  getHelpCategoryByIdController
);

// ADMIN: Update category
router.patch(
  "/categories/:categoryId",
  requireRole("ADMIN"),
  updateHelpCategoryController
);

// ADMIN: Delete category
router.delete(
  "/categories/:categoryId",
  requireRole("ADMIN"),
  deleteHelpCategoryController
);

// --------------------------------------------------
// HELP ARTICLES
// --------------------------------------------------

// ADMIN: Create article
router.post(
  "/articles",
  requireRole("ADMIN"),
  createHelpArticleController
);

// All authenticated users: List visible articles
router.get(
  "/articles",
  getAllHelpArticlesController
);

// All authenticated users: Get visible article by slug
router.get(
  "/articles/slug/:slug",
  getHelpArticleBySlugController
);

// ADMIN: Get article by ID, including drafts
router.get(
  "/articles/:articleId",
  requireRole("ADMIN"),
  getHelpArticleByIdController
);

// ADMIN: Update article
router.patch(
  "/articles/:articleId",
  requireRole("ADMIN"),
  updateHelpArticleController
);

// ADMIN: Publish article
router.patch(
  "/articles/:articleId/publish",
  requireRole("ADMIN"),
  publishHelpArticleController
);

// ADMIN: Unpublish article
router.patch(
  "/articles/:articleId/unpublish",
  requireRole("ADMIN"),
  unpublishHelpArticleController
);

// ADMIN: Delete article
router.delete(
  "/articles/:articleId",
  requireRole("ADMIN"),
  deleteHelpArticleController
);

export default router;
