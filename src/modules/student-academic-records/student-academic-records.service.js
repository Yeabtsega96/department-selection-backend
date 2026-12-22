import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

export async function createStudentAcademicRecord(
  data,
  recordedBy,
  ipAddress = null,
) {
  const { universityStudentId, academicYearId, semester, semesterGPA } = data;

  // 1. Find student by university student ID
  const student = await prisma.studentProfile.findUnique({
    where: { universityStudentId },
    select: {
      id: true,
      studentStatus: true,
    },
  });

  if (!student) {
    const error = new Error(
      `Student with universityStudentId ${universityStudentId} not found.`,
    );
    error.statusCode = 404;
    throw error;
  }

  // 2. Check whether student is active
  if (student.studentStatus !== "ACTIVE") {
    const error = new Error("Cannot record GPA for an inactive student.");
    error.statusCode = 409;
    throw error;
  }

  // 3. Find academic year
  const academicYear = await prisma.academicYear.findUnique({
    where: { id: academicYearId },
    select: { id: true, status: true },
  });

  if (!academicYear) {
    const error = new Error(
      `Academic year with ID ${academicYearId} not found.`,
    );
    error.statusCode = 404;
    throw error;
  }

  // 4. Only allow records for the active academic year
  if (academicYear.status !== "ACTIVE") {
    const error = new Error(
      "Academic records can only be created for the active academic year.",
    );
    error.statusCode = 409;
    throw error;
  }

  // 5. Create academic record
  try {
    return await prisma.$transaction(async (tx) => {
      const academicRecord = await tx.studentAcademicRecord.create({
        data: {
          studentId: student.id,
          academicYearId,
          semester,
          semesterGPA,
          recordedBy,
        },
        select: {
          id: true,
          semester: true,
          semesterGPA: true,
          recordedAt: true,
          updatedAt: true,
          student: {
            select: {
              universityStudentId: true,
              user: {
                select: {
                  name: true,
                },
              },
            },
          },
          academicYear: {
            select: {
              id: true,
              name: true,
            },
          },
          recorder: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      await createAuditLog(
        {
          actorId: recordedBy,
          action: "STUDENT_ACADEMIC_RECORD_CREATED",
          entityType: "StudentAcademicRecord",
          entityId: academicRecord.id,
          newData: {
            studentId: student.id,
            universityStudentId,
            academicYearId,
            academicYearName: academicRecord.academicYear.name,
            semester,
            semesterGPA: Number(academicRecord.semesterGPA),
            recordedBy,
          },
          reason: "Student academic record created.",
          ipAddress,
        },
        tx,
      );

      return academicRecord;
    });
  } catch (error) {
    if (error.code === "P2002") {
      const conflictError = new Error(
        "An academic record already exists for this student, academic year, and semester.",
      );
      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  }
}

export async function getStudentAcademicRecords({
  page = 1,
  limit = 10,
  universityStudentId,
  academicYearId,
  semester,
  search,
}) {
  // 1. Pagination
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNumber - 1) * pageSize;

  // 2. Build filters
  const where = {
    ...(academicYearId && {
      academicYearId: academicYearId.trim(),
    }),

    ...(semester &&
      ["FIRST_SEMESTER", "SECOND_SEMESTER"].includes(
        semester.toUpperCase(),
      ) && {
        semester: semester.toUpperCase(),
      }),

    AND: [
      ...(universityStudentId
        ? [
            {
              student: {
                universityStudentId: universityStudentId.trim(),
              },
            },
          ]
        : []),

      ...(search
        ? [
            {
              OR: [
                {
                  student: {
                    universityStudentId: {
                      contains: search.trim(),
                    },
                  },
                },
                {
                  student: {
                    user: {
                      name: {
                        contains: search.trim(),
                      },
                    },
                  },
                },
              ],
            },
          ]
        : []),
    ],
  };

  // 3. Retrieve records and total count
  const [records, total] = await prisma.$transaction([
    prisma.studentAcademicRecord.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: {
        recordedAt: "desc",
      },

      select: {
        id: true,
        semester: true,
        semesterGPA: true,
        recordedAt: true,
        updatedAt: true,

        student: {
          select: {
            id: true,
            universityStudentId: true,
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },

        academicYear: {
          select: {
            id: true,
            name: true,
          },
        },

        recorder: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),

    prisma.studentAcademicRecord.count({ where }),
  ]);

  return {
    data: records,
    pagination: {
      total,
      currentPage: pageNumber,
      totalPage: Math.ceil(total / pageSize),
      pageSize,
    },
  };
}

export async function getStudentAcademicRecordById(id) {
  const record = await prisma.studentAcademicRecord.findUnique({
    where: { id },
    select: {
      id: true,
      semester: true,
      semesterGPA: true,
      recordedAt: true,
      updatedAt: true,

      student: {
        select: {
          id: true,
          universityStudentId: true,
          gender: true,
          enrollmentYear: true,
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },

      academicYear: {
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          status: true,
        },
      },

      recorder: {
        select: {
          id: true,
          name: true,
        },
      },

      corrections: {
        orderBy: {
          correctedAt: "desc",
        },
        select: {
          id: true,
          oldGPA: true,
          newGPA: true,
          reason: true,
          correctedAt: true,
          corrector: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!record) {
    const error = new Error("Student academic record not found.");
    error.statusCode = 404;
    throw error;
  }

  return record;
}

export async function updateStudentAcademicRecord(
  id,
  data,
  correctedBy,
  ipAddress = null,
) {
  const { semesterGPA, reason } = data;

  return prisma.$transaction(async (tx) => {
    // 1. Find existing academic record
    const academicRecord = await tx.studentAcademicRecord.findUnique({
      where: { id },
      select: {
        id: true,
        semesterGPA: true,
      },
    });

    if (!academicRecord) {
      const error = new Error("Student academic record not found.");
      error.statusCode = 404;
      throw error;
    }

    // 2. Get previous GPA
    const oldGPA = Number(academicRecord.semesterGPA);

    // 3. Check whether GPA has changed
    if (oldGPA === semesterGPA) {
      const error = new Error(
        "The new GPA must be different from the existing GPA.",
      );
      error.statusCode = 409;
      throw error;
    }

    // 4. Update academic record
    const updatedRecord = await tx.studentAcademicRecord.update({
      where: { id },
      data: {
        semesterGPA,
      },
      select: {
        id: true,
        semester: true,
        semesterGPA: true,
        recordedAt: true,
        updatedAt: true,
      },
    });

    // 5. Save correction history
    const correction = await tx.studentAcademicRecordCorrection.create({
      data: {
        academicRecordId: id,
        oldGPA,
        newGPA: semesterGPA,
        reason,
        correctedBy,
      },

      select: {
        id: true,
        oldGPA: true,
        newGPA: true,
        reason: true,
        correctedAt: true,
        corrector: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    await createAuditLog(
      {
        actorId: correctedBy,
        action: "STUDENT_ACADEMIC_RECORD_CORRECTED",
        entityType: "StudentAcademicRecord",
        entityId: id,
        oldData: {
          semesterGPA: oldGPA,
        },
        newData: {
          semesterGPA: Number(updatedRecord.semesterGPA),
          correctedBy,
          correctionId: correction.id,
          reason: correction.reason,
        },
        reason,
        ipAddress,
      },
      tx,
    );

    return {
      academicRecord: updatedRecord,
      correction,
    };
  });
}

export async function getStudentAcademicRecordCorrections(id) {
  const academicRecord = await prisma.studentAcademicRecord.findUnique({
    where: { id },
    select: {
      id: true,
    },
  });

  if (!academicRecord) {
    const error = new Error("Student academic record not found.");
    error.statusCode = 404;
    throw error;
  }

  // Retrieve correction history
  const corrections = await prisma.studentAcademicRecordCorrection.findMany({
    where: { academicRecordId: id },
    orderBy: {
      correctedAt: "desc",
    },
    select: {
      id: true,
      oldGPA: true,
      newGPA: true,
      reason: true,
      correctedAt: true,
      corrector: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
  return corrections;
}
