
import {
  createHelpCategory,
  getAllHelpCategories,
  getHelpCategoryById,
  updateHelpCategory,
  deleteHelpCategory,
  createHelpArticle,
  getAllHelpArticles,
  getHelpArticleBySlug,
  getHelpArticleById,
  updateHelpArticle,
  publishHelpArticle,
  unpublishHelpArticle,
  deleteHelpArticle,
} from "./help.service.js";

import {
  validateCreateHelpCategory,
  validateUpdateHelpCategory,
  validateCreateHelpArticle,
  validateUpdateHelpArticle,
  validateHelpListQuery,
} from "./help.validation.js";

// --------------------------------------------------
// SHARED RESPONSE HELPER
// --------------------------------------------------

function validationFailed(res, errors) {
  return res.status(400).json({
    success: false,
    message: "Validation failed.",
    errors,
  });
}

// --------------------------------------------------
// CATEGORY CONTROLLERS
// --------------------------------------------------

// ADMIN: Create category
export async function createHelpCategoryController(req, res, next) {
  const validation = validateCreateHelpCategory(req.body);

  if (!validation.valid) {
    return validationFailed(res, validation.errors);
  }

  try {
    const result = await createHelpCategory(validation.data);

    return res.status(201).json({
      success: true,
      message: "Help category created successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// Authenticated users: Get categories
export async function getAllHelpCategoriesController(req, res, next) {
  const validation = validateHelpListQuery(req.query);

  if (!validation.valid) {
    return validationFailed(res, validation.errors);
  }

  try {
    const result = await getAllHelpCategories({
      page: validation.data.page,
      limit: validation.data.limit,
      search: validation.data.search,
      isActive: validation.data.isActive,
      isAdmin: req.user?.role === "ADMIN",
    });

    return res.status(200).json({
      success: true,
      message: "Help categories retrieved successfully.",
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

// Authenticated users: Get category by ID
export async function getHelpCategoryByIdController(req, res, next) {
  try {
    const result = await getHelpCategoryById(
      req.params.categoryId,
      req.user?.role === "ADMIN"
    );

    return res.status(200).json({
      success: true,
      message: "Help category retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN: Update category
export async function updateHelpCategoryController(req, res, next) {
  const validation = validateUpdateHelpCategory(req.body);

  if (!validation.valid) {
    return validationFailed(res, validation.errors);
  }

  try {
    const result = await updateHelpCategory(
      req.params.categoryId,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Help category updated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN: Delete category
export async function deleteHelpCategoryController(req, res, next) {
  try {
    const result = await deleteHelpCategory(req.params.categoryId);

    return res.status(200).json({
      success: true,
      message: "Help category deleted successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// ARTICLE CONTROLLERS
// --------------------------------------------------

// ADMIN: Create article
export async function createHelpArticleController(req, res, next) {
  const validation = validateCreateHelpArticle(req.body);

  if (!validation.valid) {
    return validationFailed(res, validation.errors);
  }

  try {
    const result = await createHelpArticle(
      validation.data,
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: "Help article created successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// Authenticated users: Get articles
export async function getAllHelpArticlesController(req, res, next) {
  const validation = validateHelpListQuery(req.query);

  if (!validation.valid) {
    return validationFailed(res, validation.errors);
  }

  try {
    const result = await getAllHelpArticles({
      page: validation.data.page,
      limit: validation.data.limit,
      search: validation.data.search,
      categoryId: validation.data.categoryId,
      isPinned: validation.data.isPinned,
      role: req.user?.role,
      isAdmin: req.user?.role === "ADMIN",
    });

    return res.status(200).json({
      success: true,
      message: "Help articles retrieved successfully.",
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

// Authenticated users: Get article by slug
export async function getHelpArticleBySlugController(req, res, next) {
  try {
    const result = await getHelpArticleBySlug(
      req.params.slug,
      {
        role: req.user?.role,
        isAdmin: req.user?.role === "ADMIN",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Help article retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN: Get article by ID (including drafts)
export async function getHelpArticleByIdController(req, res, next) {
  try {
    const result = await getHelpArticleById(
      req.params.articleId,
      {
        role: req.user?.role,
        isAdmin: req.user?.role === "ADMIN",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Help article retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN: Update article
export async function updateHelpArticleController(req, res, next) {
  const validation = validateUpdateHelpArticle(req.body);

  if (!validation.valid) {
    return validationFailed(res, validation.errors);
  }

  try {
    const result = await updateHelpArticle(
      req.params.articleId,
      validation.data,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Help article updated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN: Publish article
export async function publishHelpArticleController(req, res, next) {
  try {
    const result = await publishHelpArticle(
      req.params.articleId,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Help article published successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN: Unpublish article
export async function unpublishHelpArticleController(req, res, next) {
  try {
    const result = await unpublishHelpArticle(
      req.params.articleId,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Help article unpublished successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN: Delete article
export async function deleteHelpArticleController(req, res, next) {
  try {
    const result = await deleteHelpArticle(req.params.articleId);

    return res.status(200).json({
      success: true,
      message: "Help article deleted successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
