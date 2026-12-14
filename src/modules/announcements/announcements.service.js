import prisma from "../../config/prisma.js";
const ANNOUNCEMENT_INCLUDE = {
    creator: {
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
        },
    },

    updater : {
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
        },
    },
    targetRoles: {
        select: {
            id: true,
            role: true,
        },
    },
    targetSchools: {
        select: {
            id: true,
            school: {
                select: {
                    id: true,
                    code: true,
                    name: true,
                },
            },
        },
    },
    targetDepartments: {
        select: {
            id: true,
            department: {
                select: {
                    id: true,
                    code: true,
                    name: true,
                },
            },
        },
    },
};

function createHttpError(message, statusCode) {
   const error = new Error(message);
   error.statusCode = statusCode;
   return error;
}

async function validateAndNormalizeTargets(tx, audienceType, rawTargets = {}) {
    const targetRoles = rawTargets.targetRoles ?? [];
    const targetSchoolIds = rawTargets.targetSchoolIds ?? [];
    const targetDepartmentIds = rawTargets.targetDepartmentIds ?? [];
if(audienceType === "SCHOOLS") {
    const schools = await tx.school.findMany({
        where: { id: { in: targetSchoolIds } },
        select: { id: true, isActive: true },
    });

    if(schools.length !== targetSchoolIds.length) {
        throw createHttpError("One or more target schools were not found.", 404);
    }

    const inactiveSchool = schools.find((s) => !s.isActive);
    if(inactiveSchool) {
        throw createHttpError(
            "Cannot target an inactive school.", 400
        );
    }
}

if(audienceType === "DEPARTMENTS") {
    const departments = await tx.department.findMany({
        where: {id: { in: targetDepartmentIds } },
        select: {id: true, isActive: true },
    });

    if(departments.length !== targetDepartmentIds.length) {
        throw createHttpError("One or more target departments ere not found.", 404);
    }

    const inactiveDept = departments.find((d) => !d.isActive);
    if(inactiveDept) {
        throw createHttpError("Cannot target an inactive department.", 400);
    }
}

// keep target rows aligned with the active audienceType
 return {
    roles: audienceType === "ROLES" ? targetRoles: [],
    schoolIds: audienceType === "SCHOOLS" ? targetSchoolIds: [],
    departmentIds: audienceType === "DEPARTMENTS" ? targetDepartmentIds: [],
  }
}

 async function getUserAudienceContext(user) {
  const userId = user.id;
  const role = user.role;

  const [studentProfile, activeDeanAssignments, activeHeadAssignments] =
    await Promise.all([
      prisma.studentProfile.findUnique({
        where: { userId },
        select: {
          id: true,
          preferences: {
            select: {
              department: {
                select: {
                  id: true,
                  schoolId: true,
                },
              },
            },
          },
        },
      }),
      prisma.schoolDeanAssignment.findMany({
        where: { userId, status: "ACTIVE" },
        select: {
          schoolId: true,
          school: {
            select: {
              departments: {
                where: { isActive: true },
                select: { id: true },
              },
            },
          },
        },
      }),
      prisma.departmentHeadAssignment.findMany({
        where: { userId, status: "ACTIVE" },
        select: {
          departmentId: true,
          department: {
            select: { schoolId: true },
          },
        },
      }),
    ]);

  const schoolIds = new Set();
  const departmentIds = new Set();

  for (const dean of activeDeanAssignments) {
    if (dean.schoolId) schoolIds.add(dean.schoolId);
    for (const dept of dean.school?.departments ?? []) {
      departmentIds.add(dept.id);
    }
  }

  for (const head of activeHeadAssignments) {
    if (head.departmentId) departmentIds.add(head.departmentId);
    if (head.department?.schoolId) schoolIds.add(head.department.schoolId);
  }

  for (const pref of studentProfile?.preferences ?? []) {
    if (pref.department?.id) departmentIds.add(pref.department.id);
    if (pref.department?.schoolId) schoolIds.add(pref.department.schoolId);
  }

  return {
    role,
    schoolIds: [...schoolIds],
    departmentIds: [...departmentIds],
  };
}

   function buildAudienceWhereClause(ctx) {
    const clauses = [{ audienceType: "ALL_USERS" }];

          if(ctx.role) {
             clauses.push({
                AND: [
                  { audienceType: "ROLES"},
                  { targetRoles: {some: { role: ctx.role } } },
              ],
           });
         }

         if(ctx.schoolIds.length > 0) {
          clauses.push({
               AND:[
                { audienceType: "SCHOOL"},
                { targetSchools: {some: { schoolId : { in: ctx.schoolIds }}}}
            ]
          })
         }
         if(ctx.departmentIds.length > 0) {
            clauses.push({
                AND: [
                    { audienceType: "DEPARTMENTS" },
                    { targetDepartments: {
                        some: { departmentId: { in: ctx.departmentIds } },
                    },
                  },
                ],
            });
         }
         return { OR:clauses };
   }

   export async function createAnnouncement({ data, createdBy }) {
         const {
            title,
            content,
            status= "DRAFT",
            audienceType = "ALL_USERS",
            isPinned = false,
            expiresAt,
            targetRoles = [],
            targetSchoolIds =[],
            targetDepartmentIds = [],
         }  = data;

         const now  = new Date();
         const createdId = await prisma.$transaction(async(tx) => {
            const normalizedTargets = await validateAndNormalizeTargets(
                tx,
                audienceType,{
                    targetRoles,
                    targetSchoolIds,
                    targetDepartmentIds,
                }
            );

            const announcement = await tx.announcement.create({
                data: {
                    title,
                    content,
                    status,
                    audienceType,
                    isPinned,
                    publishedAt: status === "PUBLISHED" ? now : null,
                    expiresAt: expiresAt ? new Date(expiresAt) : null,
                    archivedAt: null,
                    createdBy,
                },
                select: { id: true },
            });

            const targetOps = buildTargetCreateData(announcement.id, normalizedTargets);
            for (const op of targetOps) {
                await op;
            }
            return announcement.id;
         });
         return getAnnouncementById(createdId, {
            id: createdBy,
            role: "ADMIN",
         });
   }
   
    export  async function getAnnouncements(filters = {}, currentUser) {
           const {
            page= 1,
            limit= 10,
            search,
            status,
            audienceType,
            isPinned,
            includeExpired = false,
           } = filters;

           const pageNumber  = Math.max(1, parseInt(page, 10) || 1);
           const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
           const skip = (pageNumber - 1) * pageSize;
           const isStaff = currentUser?.role === "ADMIN";
           const andCondition = [];

           if(isStaff) {
            if(status) {
                andCondition.push({ status });
             }
           } else {
            // Non-admin users only see PUBLISHED announcements matching their audience 
            andCondition.push({ status: "PUBLISHED"});
            if(currentUser){
                const ctx = await getUserAudienceContext(currentUser);
                andCondition.push(buildAudienceWhereClause(ctx))
              }
           }
           if(audienceType) {
            andCondition.push({ audienceType });
           }
           if(typeof isPinned === "boolean") {
            andCondition.push({ isPinned });
           }
           if(!includeExpired) {
            andCondition.push({ OR: [{ expiresAt: null }, { expiresAt:{ gt: new Date() }}],
             });
           }

           if(search) {
            andCondition.push({ OR: [{ title: { contains: search } }, { content: {contains: search } }],
            });
           }

           const where = andCondition.length > 0 ? { AND: andCondition } : {};
           const [ announcements, total] = await prisma.$transaction([
            prisma.announcement.findMany({
                where,
                skip,
                take: pageSize,
                orderBy: [
                  { isPinned: "desc" }, 
                  { publishedAt: "desc" }, 
                  { createdAt: "desc"}],

                 include: ANNOUNCEMENT_INCLUDE,
              }),
              prisma.announcement.count({ where }),
        ]);

        return {
            data: announcements,
            pagination: {
                total,
                currentPage: pageNumber,
                totalPages: Math.ceil(total / pageSize ),
                pageSize,
            },
        };
    }

  export async function getAnnouncementById(id, currentUser) {
    const announcement = await prisma.announcement.findUnique({
      where: { id },
      include: ANNOUNCEMENT_INCLUDE,
  });

  if (!announcement) {
    throw createHttpError("Announcement not found.", 404);
  }

  const isStaff = currentUser?.role === "ADMIN";
  if (!isStaff) {
    if (announcement.status !== "PUBLISHED") {
      throw createHttpError("Announcement not found.", 404);
    }

    if (announcement.expiresAt && new Date(announcement.expiresAt) <= new Date()) {
      throw createHttpError("Announcement has expired.", 404);
    }

    if (currentUser && announcement.audienceType !== "ALL_USERS") {
      const ctx = await getUserAudienceContext(currentUser);
      const matchesRole =
        announcement.audienceType === "ROLES" &&
        announcement.targetRoles.some((t) => t.role === ctx.role);
      const matchesSchool =
        announcement.audienceType === "SCHOOLS" &&
        announcement.targetSchools.some((t) =>
          ctx.schoolIds.includes(t.school.id)
        );
      const matchesDepartment =
        announcement.audienceType === "DEPARTMENTS" &&
        announcement.targetDepartments.some((t) =>
          ctx.departmentIds.includes(t.department.id)
        );

      if (
        !matchesRole &&
        !matchesSchool &&
        !matchesDepartment
      ) {
        throw createHttpError(
          "You are not authorized to view this announcement.",
          403
        );
      }
    }
  }

  return announcement;
}

 export async function updateAnnouncement({ id, data, updatedBy }) {
      const existing = await prisma.announcement.findUnique({
        where: { id },
        include: ANNOUNCEMENT_INCLUDE,
      });

      if(!existing) {
        throw createHttpError("Announcement not found.", 404);
      }
      if(existing.status === "ARCHIVED") {
        throw createHttpError("Archived announcements cannot be edited. Unpublish or restore first.", 400);
      }

      const nextAudienceType = data.audienceType ?? existing.audienceType;
      const rawTargets = {
        targetRoles:
        data.targetRoles !== undefined
              ? data.targetRoles : existing.targetRoles.map((r) => r.role),
        targetSchoolIds:
        data.targetSchoolIds !== undefined
              ? data.targetSchoolIds : existing.targetSchools.map((s) => s.school.id),
        targetDepartmentIds:
        data.targetDepartmentIds !== undefined
              ? data.targetDepartmentIds : existing.targetDepartments.map((d) => d.department.id),
       };
        await prisma.$transaction(async (tx) => {
            const normalizedTargets = await validateAndNormalizeTargets(
                tx, 
                nextAudienceType, rawTargets
            );
            if(nextAudienceType === "ROLES" && normalizedTargets.roles.length === 0) {
                throw createHttpError("At least one role is required when audienceType is ROLES.", 400);
            }
            if(nextAudienceType === "SCHOOLS" && normalizedTargets.schoolIds.length === 0) {
                throw createHttpError("At least one school ID is required when audienceType is SCHOOLS.", 400);
            }

            if(nextAudienceType === "DEPARTMENTS" && normalizedTargets.departmentIds.length === 0){
              throw createHttpError("Atleast one department Id is required when audience type is DEPARTMENTS.", 400);
            }
            await tx.announcement.update({
                where: { id },
                data: {
                    ...(data.title !== undefined && { title: data.title }),
                    ...(data.content !== undefined && { content: data.content }),
                    ...(data.audienceType !== undefined && { audienceType: data.audienceType, }),
                    ...(data.isPinned !== undefined && { isPinned: data.isPinned }),
                    ...(data.expiresAt !== undefined && { expiresAt: data.expiresAt }),
                    updatedBy,
                },
            });
        await Promise.all([
            tx.announcementTargetRole.deleteMany({ where: { announcementId: id } }),
            tx.announcementTargetSchool.deleteMany({ where: { announcementId: id } }),
            tx.announcementTargetDepartment.deleteMany({ where : { announcementId: id } }),
        ]);

        const targetOps = buildTargetCreateData(id, normalizedTargets);
        for (const op of targetOps) {
            await op;
        }
  })
        return getAnnouncementById(id, { id: updatedBy, role: "ADMIN"}) ;
}

export async function publishAnnouncement({ id, updatedBy }) {
  const existing = await prisma.announcement.findUnique({
    where: { id },
    select: { id: true, status: true },
  });

  if (!existing) {
    throw createHttpError("Announcement not found.", 404);
  }

  if (existing.status === "PUBLISHED") {
    throw createHttpError("Announcement is already published.", 400);
  }

  await prisma.announcement.update({
    where: { id },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
      archivedAt: null,
      updatedBy,
    },
  });

  return getAnnouncementById(id, { id: updatedBy, role: "ADMIN" });
}

export async function unpublishAnnouncement({ id, updatedBy }) {
  const existing = await prisma.announcement.findUnique({
    where: { id },
    select: { id: true, status: true },
  });

  if (!existing) {
    throw createHttpError("Announcement not found.", 404);
  }

  if (existing.status !== "PUBLISHED") {
    throw createHttpError(
      "Only PUBLISHED announcements can be unpublished to DRAFT.",
      400
    );
  }

  await prisma.announcement.update({
    where: { id },
    data: {
      status: "DRAFT",
      updatedBy,
    },
  });

  return getAnnouncementById(id, { id: updatedBy, role: "ADMIN" });
}

export async function archiveAnnouncement({ id, updatedBy }) {
  const existing = await prisma.announcement.findUnique({
    where: { id },
    select: { id: true, status: true },
  });

  if (!existing) {
    throw createHttpError("Announcement not found.", 404);
  }

  if (existing.status === "ARCHIVED") {
    throw createHttpError("Announcement is already archived.", 400);
  }

  await prisma.announcement.update({
    where: { id },
    data: {
      status: "ARCHIVED",
      archivedAt: new Date(),
      isPinned: false,
      updatedBy,
    },
  });

  return getAnnouncementById(id, { id: updatedBy, role: "ADMIN" });
}

export async function deleteAnnouncement(id) {
  const existing = await prisma.announcement.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw createHttpError("Announcement not found.", 404);
  }

  await prisma.announcement.delete({
    where: { id },
  });

  return { deleted: true, id };
}