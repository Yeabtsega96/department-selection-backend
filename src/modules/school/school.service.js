import prisma  from "../../config/prisma.js";

function createHttpError(message, status){
    const error = new Error(message);
    error.status = status;
    return error;
}

export async function createSchool(data) {
    const existingByCode = await prisma.school.findUnique({
        where: {code: data.code},
        select: {id: true},
    });

    if(existingByCode){
        throw createHttpError("A school with this code is already exists.", 409);
    }

    return prisma.school.create({
        data,
        include: {
            _count:{
                select: {departments: true},
            },
        },
    });
}

export async function getSchools({page, limit,search, isActive }){
    const where = {};
    if(typeof isActive === "boolean") {
        where.isActive = isActive;
    }
    if(search){
        where.OR = [
            { code: { contains: search, mode: "insensitive" } },
            { name: { contains: search } },
            {description: { contains: search} },
        ];
    }
    const skip = (page - 1) * limit;
    const [schools, total] = await Promise.all([
        prisma.school.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc"},
            select: {
                departments: {
                    id: true,
                    name: true,
                }
            },
            include: {
                _count: {
                    select: {departments: true},
                },
            },
        }),
        prisma.school.count({ where }),
    ])

    return {
        schools,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit) || 1,
        },
    };
}

export async function getSchoolById(id){
    const school = await prisma.school.findUnique({
        where: { id },
        include:{
            departments:{
                orderBy: {name: "asc"},
            },
        _count: {
            select: {departments: true},
         },
        },
    });
    if(!school) {
        throw createHttpError("School not found.", 404);
    }
    return school;
}

export async function updateSchool(id, data) {
    return prisma.$transaction(async (tx) => {
        const existing  = await tx.school.findUnique({
            where: { id },
            select: { id: true, code: true},
        });

        if(!existing){
            throw createHttpError("School not found.",404);
        }
        if(data.code && data.code !== existing.code) {
            const codeConflict = await tx.school.findUnique({
                where: {code: data.code},
                select: {id: true},
            });
            if(codeConflict && codeConflict.id !== id){
                throw createHttpError("A school with this code already exists.", 409);
            }
        }

        return tx.school.update({
            where: { id },
            data,
            include: {
                _count: {
                    select: {departments: true},
                },
            },
        });
    });
}

export async function updateSchoolStatus(id, isActive) {
    const existing = await prisma.school.findUnique({
        where: { id },
        select: {id:true },
    });
    if(!existing) {
        throw createHttpError("School not found.", 404);
    }
    return prisma.school.update({
        where: { id },
        data: { isActive },
        include:{
            _count: {
                select: {departments: true},
            },
        },
    });
}
export async function deleteSchool(id) {
 return prisma.$transaction(async (tx) => {
    const school = await tx.school.findUnique({
        where: { id },
        include: {
            _count:{
                select: {departments: true},
            },
        },
    });

    if(!school){
        throw createHttpError("School not found.", 404);
    }
    if(school._count.departments > 0) {
        throw createHttpError("Cannot delete school because it has assigned departments.", 409);
    }
    await tx.school.delete({
        where: { id },
    });
    return { id };
 })
}