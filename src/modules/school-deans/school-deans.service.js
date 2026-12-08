import prisma from "../../config/prisma.js"

const SCHOOL_DEAN_SELECT = {
        id: true,
        name: true,
        email: true,
        username: true,
        isActive: true,
        createdAt: true,
          
        employeeProfile: {
            select: {
                id: true ,
                employeeId: true,
                phone: true,
                jobTitle: true,
                office: true
            },
        },

        schoolDeanAssignments: {
            where: {
                status: "ACTIVE",
            },

            select: {
                id: true,
                assignmentType: true,
                status: true,
                startDate: true,
                endDate: true,
                school: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                    },
                },
            },
        },
};

export async function createSchoolDeanAssignment({ data, assignedBy }){
    const { schoolId, userId, assignmentType, startDate, endDate } = data;

    return prisma.$transaction(async (tx) => {
           // Validate school existence and active status
    const school = await tx.school.findUnique({
               where: { id: schoolId },
               select: {
                id: true,
                isActive: true,
               },
       });
       
       if(!school){
        const error = new Error("School not found.");
        error.statusCode = 404;
        throw error;
       }
      if(!school.isActive){
         const error = new Error("Cannot assign a school Dean to an inactive school.");
         error.statusCode = 400;
         throw error;
      }

      //validate  user existence ,DEAN role, and active account
      const deanUser = await tx.user.findUnique({
        where :{ id: userId },
        select: {
            id: true,
            role: true,
            isActive: true,
        },
      });

      if(!deanUser){
        const error = new Error("User not found")
        error.statusCode = 404;
        throw error;
      }

      if(deanUser.role !== "DEAN"){
        const error = new Error("The selected user is not a school Dean.");
        error.statusCode = 400;
        throw error;
      }

      if(!deanUser.isActive){
        const error = new Error("This user's account is inactive.");
        error.statusCode = 400;
        throw error;
      }
      // prevent multiple active school Deans per school
      const  existingSchoolDean = await tx.schoolDeanAssignment.findFirst({
        where: {
            schoolId,
            status: "ACTIVE",
        },
        select: { id: true },
      });

       if(existingSchoolDean){
        const error = new Error("This school already has an active School Dean.", );
        error.statusCode = 409;
        throw error;
       }

       // prevent multiple active school assignments for one dean

       const existingDeanAssignment = await tx.schoolDeanAssignment.findFirst({
        where: {
            userId,
            status: "ACTIVE",
        },
        select: { id: true },
       });

       if(existingDeanAssignment){
        const error = new Error("This user already has an active School Dean Assignment.",)
        error.statusCode = 409;
        throw error;
       }

       //5 Create assignment inside transaction
       return tx.schoolDeanAssignment.create({
          data: {
            schoolId,
            userId,
            assignedBy,
            assignmentType,
            startDate: new Date(startDate),
            ...(endDate && { endDate: new Date(endDate) }),
          },

          include: {
            school: {
                select: {
                    id: true,
                    code: true,
                    name: true,
                },
            },

            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                },
            },

            assigner: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
          },
       });
    });
}

export async function getSchoolDeans({
    page = 1,
    limit = 10,
    isActive,
} = {}) {
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNumber -1) * pageSize;
    
    const where = {
        role: "DEAN"
    };

    if(isActive !== undefined && isActive !== ""){
        if(isActive === true || String(isActive).toLocaleLowerCase() === "true"){
            where.isActive = true;
        } else if(isActive === false || String(isActive).toLocaleLowerCase() === "false"){
            where.isActive = false;
        }
    }

    const [schoolDeans, total] = await prisma.$transaction([
        prisma.user.findMany({
            where,
            skip,
            take: pageSize,
            orderBy: {
                createdAt: "desc",
            },
            select: SCHOOL_DEAN_SELECT,
        }),
        prisma.user.count({ where }),
    ]);

    return {
        data: schoolDeans,
        pagination: {
            total,
            currentPage: pageNumber,
            totalPages: Math.ceil(total / pageSize),
            pageSize,
        },
    };
}
    export async function getSchoolDeanById(id) {
        const schoolDean = await prisma.user.findFirst({
            where: {
                id,
                role: "DEAN",
            },
            select: SCHOOL_DEAN_SELECT,
        });
        if(!schoolDean){
            const error = new Error("School Dean not found.");
            error.statusCode = 404;
            throw error;
        }
        return schoolDean;
    }