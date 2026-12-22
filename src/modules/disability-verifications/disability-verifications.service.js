import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

const ENTITY_TYPE = "StudentDisabilityVerification";

function getVerificationSnapshot(verification) {
  return {
    id: verification.id,
    studentId: verification.studentId,
    verifiedBy: verification.verifiedBy,
    verifiedAt: verification.verifiedAt,
    hasEvidenceReference: Boolean(verification.evidenceReference),
  };
}

async function getStudentOrThrow(studentId, db = prisma) {
  const student = await db.studentProfile.findUnique({
    where: { id: studentId },
    select: { id: true },
  });

  if (!student) {
    throw createError("Student not found.", 404);
  }

  return student;
}

async function getVerificationOrThrow(id, db = prisma) {
  const verification = await db.studentDisabilityVerification.findUnique({
    where: { id },
  });

  if (!verification) {
    throw createError("Disability verification not found.", 404);
  }

  return verification;
}

// 1. Create disability verification
export async function createDisabilityVerification(
  data,
  verifiedBy,
  ipAddress = null,
) {
  const { studentId, evidenceReference, remarks } = data;

  return prisma.$transaction(async (tx) => {
    await getStudentOrThrow(studentId, tx);

    // Prevent duplicate verification records for the same student.
    const existingVerification =
      await tx.studentDisabilityVerification.findFirst({
        where: { studentId },
        select: { id: true },
      });

    if (existingVerification) {
      throw createError(
        "This student already has a disability verification record. Update the existing record instead.",
        409,
      );
    }

    const verification = await tx.studentDisabilityVerification.create({
      data: {
        studentId,
        evidenceReference: evidenceReference?.trim() || null,
        verifiedBy,
        remarks: remarks?.trim() || null,
      },
    });

    await createAuditLog(
      {
        actorId: verifiedBy,
        action: "STUDENT_DISABILITY_VERIFICATION_CREATED",
        entityType: ENTITY_TYPE,
        entityId: verification.id,
        newData: getVerificationSnapshot(verification),
        ipAddress,
      },
      tx,
    );

    return verification;
  });
}

// 2. Get all disability verifications
export async function getDisabilityVerifications({
  page = 1,
  limit = 10,
  studentId,
  verifiedBy,
  verifiedFrom,
  verifiedTo,
} = {}) {
  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (parsedPage - 1) * parsedLimit;

  const where = {};

  if (studentId) {
    where.studentId = studentId;
  }

  if (verifiedBy) {
    where.verifiedBy = verifiedBy;
  }

  if (verifiedFrom || verifiedTo) {
    where.verifiedAt = {};

    if (verifiedFrom) {
      where.verifiedAt.gte = new Date(verifiedFrom);
    }

    if (verifiedTo) {
      where.verifiedAt.lte = new Date(verifiedTo);
    }
  }

  const [verifications, total] = await prisma.$transaction([
    prisma.studentDisabilityVerification.findMany({
      where,
      skip,
      take: parsedLimit,
      orderBy: { verifiedAt: "desc" },
      include: {
        student: {
          select: {
            id: true,
            universityStudentId: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        verifier: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),

    prisma.studentDisabilityVerification.count({ where }),
  ]);

  return {
    verifications,
    pagination: {
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / parsedLimit),
      hasNextPage: parsedPage * parsedLimit < total,
      hasPreviousPage: parsedPage > 1,
    },
  };
}

// 3. Get verification by ID
export async function getDisabilityVerificationById(id) {
  const verification = await prisma.studentDisabilityVerification.findUnique({
    where: { id },
    include: {
      student: {
        select: {
          id: true,
          universityStudentId: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      verifier: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!verification) {
    throw createError("Disability verification not found.", 404);
  }

  return verification;
}

// 4. Get verification by student ID
export async function getStudentDisabilityVerification(studentId) {
  await getStudentOrThrow(studentId);

  return prisma.studentDisabilityVerification.findFirst({
    where: { studentId },
    orderBy: { verifiedAt: "desc" },
    include: {
      student: {
        select: {
          id: true,
          universityStudentId: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      verifier: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

// 5. Update disability verification
export async function updateDisabilityVerification(
  id,
  data,
  updatedBy,
  ipAddress = null,
) {
  return prisma.$transaction(async (tx) => {
    const existingVerification = await getVerificationOrThrow(id, tx);

    const updateData = {};

    if (data.evidenceReference !== undefined) {
      updateData.evidenceReference = data.evidenceReference?.trim() || null;
    }

    if (data.remarks !== undefined) {
      updateData.remarks = data.remarks?.trim() || null;
    }

    if (Object.keys(updateData).length === 0) {
      throw createError("No valid fields provided for update.");
    }

    const updatedVerification = await tx.studentDisabilityVerification.update({
      where: { id },
      data: updateData,
    });

    await createAuditLog(
      {
        actorId: updatedBy,
        action: "STUDENT_DISABILITY_VERIFICATION_UPDATED",
        entityType: ENTITY_TYPE,
        entityId: id,
        oldData: getVerificationSnapshot(existingVerification),
        newData: getVerificationSnapshot(updatedVerification),
        ipAddress,
      },
      tx,
    );

    return updatedVerification;
  });
}

// 6. Delete disability verification
export async function deleteDisabilityVerification(
  id,
  deletedBy,
  ipAddress = null,
  reason = null,
) {
  return prisma.$transaction(async (tx) => {
    const existingVerification = await getVerificationOrThrow(id, tx);

    await tx.studentDisabilityVerification.delete({
      where: { id },
    });

    await createAuditLog(
      {
        actorId: deletedBy,
        action: "STUDENT_DISABILITY_VERIFICATION_DELETED",
        entityType: ENTITY_TYPE,
        entityId: id,
        oldData: getVerificationSnapshot(existingVerification),
        reason,
        ipAddress,
      },
      tx,
    );

    return existingVerification;
  });
}
