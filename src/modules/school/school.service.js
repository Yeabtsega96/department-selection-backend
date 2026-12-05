import prisma from "../../config/prisma.js";

function createHttpError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export async function createSchool(data) {
  const existingByCode = await prisma.school.findUnique({
    where: { code: data.code },
    select: { id: true },
  });

  if (existingByCode) {
    throw createHttpError("A school with this code is already exists.", 409);
  }

  return prisma.school.create({
    data,
    include: {
      _count: {
        select: { departments: true },
      },
    },
  });
}

export async function getSchools({
  page = 1,
  limit = 10,
  search,
  isActive,
} = {}) {
  // 1. Normalize pagination
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

  const skip = (pageNumber - 1) * pageSize;

  // 2. Build filters
  const where = {};

  if (
    typeof isActive === "boolean" ||
    isActive === "true" ||
    isActive === "false"
  ) {
    where.isActive = isActive === true || isActive === "true";
  }

  if (search?.trim()) {
    where.OR = [
      { code: { contains: search.trim(), mode: "insensitive" } },
      { name: { contains: search.trim(), mode: "insensitive" } },
      { description: { contains: search.trim(), mode: "insensitive" } },
    ];
  }

  // 3. Fetch schools and total count
  const [schools, total] = await Promise.all([
    prisma.school.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        code: true,
        name: true,
        description: true,
        isActive: true,
        createdAt: true,

        departments: {
          select: {
            id: true,
            name: true,
          },
        },

        _count: {
          select: {
            departments: true,
          },
        },
      },
    }),

    prisma.school.count({ where }),
  ]);

  // 4. Return response
  return {
    schools,
    pagination: {
      total,
      currentPage: pageNumber,
      pageSize,
      totalPage: Math.ceil(total / pageSize),
    },
  };
}

export async function getSchoolById(id) {
  if (!id) {
    throw createHttpError("School ID is required.", 400);
  }

  const school = await prisma.school.findUnique({
    where: { id },
    include: {
      departments: {
        orderBy: { name: "asc" },
        select: {
          id: true,
          code: true,
          name: true,
          isActive: true,
        },
      },
      _count: {
        select: {
          departments: true,
        },
      },
    },
  });

  if (!school) {
    throw createHttpError("School not found.", 404);
  }

  return school;
}

export async function updateSchool(id, data) {
  if (!id) {
    throw createHttpError("School ID is required.", 400);
  }

  if (!data || Object.keys(data).length === 0) {
    throw createHttpError("At least one field is required.", 400);
  }

  return prisma.$transaction(async (tx) => {
    const existing = await tx.school.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
      },
    });

    if (!existing) {
      throw createHttpError("School not found.", 404);
    }

    if (data.code && data.code !== existing.code) {
      const codeConflict = await tx.school.findUnique({
        where: { code: data.code },
        select: { id: true },
      });

      if (codeConflict) {
        throw createHttpError(
          "A school with this code already exists.",
          409,
        );
      }
    }

    return tx.school.update({
      where: { id },
      data,
      include: {
        _count: {
          select: {
            departments: true,
          },
        },
      },
    });
  });
}

export async function updateSchoolStatus(id, isActive) {
  if (!id) {
    throw createHttpError("School ID is required.", 400);
  }

  if (typeof isActive !== "boolean") {
    throw createHttpError("isActive must be a boolean.", 400);
  }

  const existing = await prisma.school.findUnique({
    where: { id },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!existing) {
    throw createHttpError("School not found.", 404);
  }

  if (existing.isActive === isActive) {
    throw createHttpError(
      `School is already ${isActive ? "active" : "inactive"}.`,
      400,
    );
  }

  return prisma.school.update({
    where: { id },
    data: { isActive },
    include: {
      _count: {
        select: {
          departments: true,
        },
      },
    },
  });
}


export async function deleteSchool(id) {
  if (!id) {
    throw createHttpError("School ID is required.", 400);
  }

  return prisma.$transaction(async (tx) => {
    const school = await tx.school.findUnique({
      where: { id },
      select: {
        id: true,
        _count: {
          select: {
            departments: true,
            schoolDeanAssignments: true,
          },
        },
      },
    });

    if (!school) {
      throw createHttpError("School not found.", 404);
    }

    if (school._count.departments > 0) {
      throw createHttpError(
        "Cannot delete school because it has assigned departments.",
        409,
      );
    }

    if (school._count.schoolDeanAssignments > 0) {
      throw createHttpError(
        "Cannot delete school because it has School Dean assignment history.",
        409,
      );
    }

    await tx.school.delete({
      where: { id },
    });

    return { id };
  });
}
