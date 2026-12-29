
import prisma from "../../config/prisma.js";

import { createError } from "../../utils/createError.js";

// --------------------------------------------------
// SHARED HELPERS
// --------------------------------------------------

function normalizePagination(page = 1, limit = 10) {
  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

  return {
    page: pageNumber,
    limit: pageSize,
    skip: (pageNumber - 1) * pageSize,
  };
}

function buildPagination(total, page, limit) {
  const totalPages = Math.ceil(total / limit);

  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

function generateSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function generateUniqueSlug(title, excludeId = null) {
  const baseSlug = generateSlug(title);

  if (!baseSlug) {
    throw createError("A valid article title is required.");
  }

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.helpArticle.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!existing || existing.id === excludeId) {
      return slug;
    }

    counter++;
    slug = `${baseSlug}-${counter}`;
  }
}

function buildArticleVisibilityWhere({ role, isAdmin = false }) {
  if (isAdmin) {
    return {};
  }

  if (!role) {
    throw createError("User role is required.", 403);
  }

  return {
    isPublished: true,
    category: {
      isActive: true,
    },
    OR: [
      // Articles without target roles are public
      {
        targetRoles: {
          none: {},
        },
      },
      // Articles targeted to the current user's role
      {
        targetRoles: {
          some: {
            role,
          },
        },
      },
    ],
  };
}

function handlePrismaError(error) {
  if (error.code === "P2002") {
    throw createError("A record with this unique value already exists.", 409);
  }

  if (error.code === "P2003") {
    throw createError(
      "This record cannot be deleted because it is referenced by other records.",
      409
    );
  }

  if (error.code === "P2025") {
    throw createError("Record not found.", 404);
  }

  throw error;
}

// --------------------------------------------------
// CATEGORY SERVICES
// --------------------------------------------------

export async function createHelpCategory(data) {
  const { name, description, icon, sortOrder = 0 } = data;

  if (!name?.trim()) {
    throw createError("Category name is required.");
  }

  try {
    return await prisma.helpCategory.create({
      data: {
        name: name.trim(),
        description,
        icon,
        sortOrder,
      },
    });
  } catch (error) {
    handlePrismaError(error);
  }
}

export async function getAllHelpCategories({
  page = 1,
  limit = 10,
  search,
  isActive,
  isAdmin = false,
} = {}) {
  const pagination = normalizePagination(page, limit);

  const where = {};

  if (!isAdmin) {
    where.isActive = true;
  } else if (isActive !== undefined) {
    where.isActive = isActive === true || isActive === "true";
  }

  if (search?.trim()) {
    where.name = {
      contains: search.trim(),
    };
  }

  const [categories, total] = await prisma.$transaction([
    prisma.helpCategory.findMany({
      where,
      include: {
        _count: {
          select: {
            articles: true,
          },
        },
      },
      orderBy: [
        { sortOrder: "asc" },
        { name: "asc" },
      ],
      skip: pagination.skip,
      take: pagination.limit,
    }),

    prisma.helpCategory.count({ where }),
  ]);

  return {
    data: categories,
    pagination: buildPagination(
      total,
      pagination.page,
      pagination.limit
    ),
  };
}

export async function getHelpCategoryById(categoryId, isAdmin = false) {
  const category = await prisma.helpCategory.findFirst({
    where: {
      id: categoryId,
      ...(isAdmin ? {} : { isActive: true }),
    },
    include: {
      _count: {
        select: {
          articles: true,
        },
      },
    },
  });

  if (!category) {
    throw createError("Help category not found.", 404);
  }

  return category;
}

export async function updateHelpCategory(categoryId, data) {
  const existing = await prisma.helpCategory.findUnique({
    where: { id: categoryId },
  });

  if (!existing) {
    throw createError("Help category not found.", 404);
  }

  const updateData = {};

  if (data.name !== undefined) {
    if (!data.name.trim()) {
      throw createError("Category name cannot be empty.");
    }

    updateData.name = data.name.trim();
  }

  if (data.description !== undefined) {
    updateData.description = data.description;
  }

  if (data.icon !== undefined) {
    updateData.icon = data.icon;
  }

  if (data.sortOrder !== undefined) {
    updateData.sortOrder = data.sortOrder;
  }

  if (data.isActive !== undefined) {
    updateData.isActive = data.isActive;
  }

  try {
    return await prisma.helpCategory.update({
      where: { id: categoryId },
      data: updateData,
    });
  } catch (error) {
    handlePrismaError(error);
  }
}

export async function deleteHelpCategory(categoryId) {
  const category = await prisma.helpCategory.findUnique({
    where: { id: categoryId },
    include: {
      _count: {
        select: {
          articles: true,
        },
      },
    },
  });

  if (!category) {
    throw createError("Help category not found.", 404);
  }

  if (category._count.articles > 0) {
    throw createError(
      "Cannot delete this category because it contains articles. Deactivate it instead.",
      409
    );
  }

  return prisma.helpCategory.delete({
    where: { id: categoryId },
  });
}

// --------------------------------------------------
// ARTICLE SERVICES
// --------------------------------------------------

export async function createHelpArticle(data, createdBy) {
  const {
    title,
    summary,
    content,
    categoryId,
    targetRoles = [],
    isPinned = false,
  } = data;

  if (!title?.trim()) {
    throw createError("Article title is required.");
  }

  if (!content?.trim()) {
    throw createError("Article content is required.");
  }

  if (!categoryId) {
    throw createError("Category is required.");
  }

  if (!createdBy) {
    throw createError("Article creator is required.");
  }

  if (!Array.isArray(targetRoles)) {
    throw createError("Target roles must be an array.");
  }

  const category = await prisma.helpCategory.findUnique({
    where: { id: categoryId },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!category || !category.isActive) {
    throw createError("Active help category not found.", 404);
  }

  const slug = await generateUniqueSlug(title);

  try {
    return await prisma.helpArticle.create({
      data: {
        title: title.trim(),
        slug,
        summary,
        content,
        categoryId,
        isPinned,
        createdBy,

        targetRoles: {
          create: [...new Set(targetRoles)].map((role) => ({
            role,
          })),
        },
      },
      include: {
        category: true,
        targetRoles: true,
        creator: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  } catch (error) {
    handlePrismaError(error);
  }
}

export async function getAllHelpArticles({
  page = 1,
  limit = 10,
  search,
  categoryId,
  isPinned,
  role,
  isAdmin = false,
} = {}) {
  const pagination = normalizePagination(page, limit);

  const where = {
    ...buildArticleVisibilityWhere({ role, isAdmin }),
  };

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (isPinned !== undefined) {
    where.isPinned = isPinned === true || isPinned === "true";
  }

  if (search?.trim()) {
  where.AND = [
    {
      OR: [
        { title: { contains: search.trim() } },
        { summary: { contains: search.trim() } },
        { content: { contains: search.trim() } },
      ],
    },
  ];
}

  const [articles, total] = await prisma.$transaction([
    prisma.helpArticle.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
          },
        },
        targetRoles: true,
        creator: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: [
        { isPinned: "desc" },
        { publishedAt: "desc" },
        { createdAt: "desc" },
      ],
      skip: pagination.skip,
      take: pagination.limit,
    }),

    prisma.helpArticle.count({ where }),
  ]);

  return {
    data: articles,
    pagination: buildPagination(
      total,
      pagination.page,
      pagination.limit
    ),
  };
}

export async function getHelpArticleBySlug(
  slug,
  { role, isAdmin = false } = {}
) {
  const article = await prisma.helpArticle.findFirst({
    where: {
      slug,
      ...buildArticleVisibilityWhere({ role, isAdmin }),
    },
    include: {
      category: true,
      targetRoles: true,
      creator: {
        select: {
          id: true,
          name: true,
        },
      },
      updater: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!article) {
    throw createError("Help article not found.", 404);
  }

  return article;
}

export async function getHelpArticleById(
  articleId,
  { role, isAdmin = false } = {}
) {
  const article = await prisma.helpArticle.findFirst({
    where: {
      id: articleId,
      ...buildArticleVisibilityWhere({ role, isAdmin }),
    },
    include: {
      category: true,
      targetRoles: true,
      creator: {
        select: {
          id: true,
          name: true,
        },
      },
      updater: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!article) {
    throw createError("Help article not found.", 404);
  }

  return article;
}

export async function updateHelpArticle(articleId, data, updatedBy) {
  const existing = await prisma.helpArticle.findUnique({
    where: { id: articleId },
  });

  if (!existing) {
    throw createError("Help article not found.", 404);
  }

  const updateData = {};

  if (data.title !== undefined) {
    if (!data.title.trim()) {
      throw createError("Article title cannot be empty.");
    }

    updateData.title = data.title.trim();
    updateData.slug = await generateUniqueSlug(
      data.title,
      articleId
    );
  }

  if (data.summary !== undefined) {
    updateData.summary = data.summary;
  }

  if (data.content !== undefined) {
    if (!data.content.trim()) {
      throw createError("Article content cannot be empty.");
    }

    updateData.content = data.content;
  }

  if (data.categoryId !== undefined) {
    const category = await prisma.helpCategory.findUnique({
      where: { id: data.categoryId },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!category || !category.isActive) {
      throw createError("Active help category not found.", 404);
    }

    updateData.categoryId = data.categoryId;
  }

  if (data.isPinned !== undefined) {
    updateData.isPinned = data.isPinned;
  }

  if (updatedBy) {
    updateData.updatedBy = updatedBy;
  }

  if (
    data.targetRoles !== undefined &&
    !Array.isArray(data.targetRoles)
  ) {
    throw createError("Target roles must be an array.");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      if (data.targetRoles !== undefined) {
        await tx.helpArticleTargetRole.deleteMany({
          where: { articleId },
        });

        const uniqueRoles = [...new Set(data.targetRoles)];

        if (uniqueRoles.length > 0) {
          await tx.helpArticleTargetRole.createMany({
            data: uniqueRoles.map((role) => ({
              articleId,
              role,
            })),
          });
        }
      }

      return tx.helpArticle.update({
        where: { id: articleId },
        data: updateData,
        include: {
          category: true,
          targetRoles: true,
          creator: {
            select: {
              id: true,
              name: true,
            },
          },
          updater: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    });
  } catch (error) {
    handlePrismaError(error);
  }
}

// --------------------------------------------------
// PUBLISH / UNPUBLISH
// --------------------------------------------------

export async function publishHelpArticle(articleId, updatedBy) {
  const article = await prisma.helpArticle.findUnique({
    where: { id: articleId },
    include: {
      category: true,
    },
  });

  if (!article) {
    throw createError("Help article not found.", 404);
  }

  if (!article.category.isActive) {
    throw createError(
      "Cannot publish an article under an inactive category."
    );
  }

  if (!article.title.trim() || !article.content.trim()) {
    throw createError(
      "Article must have a title and content before publishing."
    );
  }

  return prisma.helpArticle.update({
    where: { id: articleId },
    data: {
      isPublished: true,
      publishedAt: new Date(),
      updatedBy,
    },
    include: {
      category: true,
      targetRoles: true,
    },
  });
}

export async function unpublishHelpArticle(articleId, updatedBy) {
  const article = await prisma.helpArticle.findUnique({
    where: { id: articleId },
    select: { id: true },
  });

  if (!article) {
    throw createError("Help article not found.", 404);
  }

  return prisma.helpArticle.update({
    where: { id: articleId },
    data: {
      isPublished: false,
      updatedBy,
    },
    include: {
      category: true,
      targetRoles: true,
    },
  });
}

// --------------------------------------------------
// DELETE ARTICLE
// --------------------------------------------------

export async function deleteHelpArticle(articleId) {
  const article = await prisma.helpArticle.findUnique({
    where: { id: articleId },
    select: { id: true },
  });

  if (!article) {
    throw createError("Help article not found.", 404);
  }

  return prisma.helpArticle.delete({
    where: { id: articleId },
  });
}
