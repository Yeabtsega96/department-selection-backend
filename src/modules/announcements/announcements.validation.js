import { UserRole } from "@prisma/client";
const ALLOWED_CREATE_STATUSES = ["DRAFT", "PUBLISHED"];
const ALLOWED_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"];
const ALLOWED_AUDIENCE_TYPES = [
         "ALL_USERS",
         "ROLES",
         "SCHOOLS",
         "DEPARTMENTS",
];

const ALLOWED_USER_ROLES = Object.values(UserRole);

function isPlainObject(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function normalizeStringArray(value, fieldName, errors) {
      if(value === undefined || value === null){
        return [];
      }

    if(!Array.isArray(value)) {
        errors.push(`${fieldName} must be an array.`);
        return [];
    }
    const normalized = [];
    for (const item of value) {
        if(typeof item !== "string" || !item.trim()) {
            errors.push(`Each item in ${fieldName} must be a non-empty string.`);
            return [];
        }
        normalized.push(item.trim());
    }
    return [...new Set(normalized)];
}

function validateAudienceTargets(audienceType, targets, errors) {

    const {
        targetRoles,
        targetSchoolIds,
        targetDepartmentIds,
    } = targets;

    if(audienceType === "ROLES" && targetRoles.length === 0) {
         errors.push("At least one role is required when audience type is ROLES.");
    }

    if(audienceType === "SCHOOLS" && targetSchoolIds.length === 0) {
        errors.push("At least one school ID is required when the audience type is SCHOOLS.");
    }
    if(audienceType === "DEPARTMENTS" && targetDepartmentIds.length === 0) {
        errors.push("At least one department ID is required when audience type is DEPARTMENTS.");
    }
}
  export function validateCreateAnnouncement(body) {
       const errors = [];
        
       if(!isPlainObject(body)){
        return {
            valid: false,
            errors: ["Request body must be an object."],
        };
     }
      
     const {
        title,
        content,
        status = "DRAFT",
        audienceType = "ALL_USERS",
        isPinned = false,
        expiresAt,
        targetRoles,
        targetSchoolIds,
        targetDepartmentIds,
     } = body;
        
     if(typeof title !== "string" || !title.trim()) {
        errors.push("Title is required.");
     }  else if (title.trim().length < 3 || title.trim().length > 255) {
        errors.push("Title must be between 3 and 255 characters.");
     }
    
     if(typeof content !== "string" || !content.trim()) {
          errors.push("Content is required.");
     }

     if(!ALLOWED_CREATE_STATUSES.includes(status)) {
        errors.push(`Initial status must be one of: ${ALLOWED_CREATE_STATUSES.join(", ")}.`);
     }

     if(!ALLOWED_AUDIENCE_TYPES.includes(audienceType)) {
        errors.push(`Audience type must be one of: ${ALLOWED_AUDIENCE_TYPES.join(", ")}.`);
     }

    if(typeof isPinned !== "boolean") {
        errors.push("isPinned must be a boolean.");
    }

    let parsedExpiresAt;

    if(expiresAt !== undefined && expiresAt !== null && expiresAt !== "" ) {
        const date = new Date(expiresAt);
        if(Number.isNaN(date.getTime())) {
            errors.push("expiresAt must be a valid date.");
        } else if (date <= new Date()) {
            errors.push("expiresAt must be a future date.");
        } else {
            parsedExpiresAt = date;
        }
    }

    const normalizedRoles = normalizeStringArray(
        targetRoles,
        "targetRoles",
        errors
    );

    for(const role of normalizedRoles) {
        if(!ALLOWED_USER_ROLES.includes(role)) {
            errors.push(`Invalid role "${role}". Allowed roles: ${ALLOWED_USER_ROLES.join(", ")}.`);
        }
    }

    const normalizedSchoolIds = normalizeStringArray(
        targetSchoolIds, "targetSchoolIds",  errors
    );
    const normalizedDepartmentIds = normalizeStringArray(
        targetDepartmentIds, "targetDepartmentIds", errors
    );
    if(ALLOWED_AUDIENCE_TYPES.includes(audienceType)) {
        validateAudienceTargets(
            audienceType,  {
                targetRoles: normalizedRoles,
                targetSchoolIds: normalizedSchoolIds,
                targetDepartmentIds: normalizedDepartmentIds,
            },
            errors
        );
    }

    if(errors.length > 0) {
        return {valid: false, errors };
    }

    return {
        valid: true,
        data: {
            title: title.trim(),
            content: content.trim(),
            status,
            audienceType,
            isPinned,
            ...(parsedExpiresAt && { expiresAt: parsedExpiresAt }),
            targetRoles: normalizedRoles,
            targetSchoolIds: normalizedSchoolIds,
            targetDepartmentIds: normalizedDepartmentIds,
        },
    };

  }
      export function validateUpdateAnnouncement(body) {
          const errors = [];

          if(!isPlainObject(body)) {
              return {
                valid: false,
                errors: ["Request body must be an object."]
              }
          };

          const  {
            title,
            content,
            isPinned,
            audienceType,
            expiresAt,
            targetRoles,
            targetSchoolIds,
            targetDepartmentIds,
          } = body;

          const data = {};
          if(title !== undefined) {
              if(typeof title !== "string" || !title.trim()) {
                errors.push("Title cannot be empty.");
              } else if (title.trim().length < 3 || title.trim().length > 255 ) {
                errors.push("Title must be between 3 and 255 characters.");
              } else {
                data.title = title.trim();
              }
          }

          if(content !== undefined) {
            if(typeof content !== "string" || !content.trim()) {
                errors.push("Content cannot be empty.")
            } else {
                   data.content = content.trim();
            }
          }
       if(audienceType !== undefined ){
        if(!ALLOWED_AUDIENCE_TYPES.includes(audienceType)) {
            errors.push(`Audience type must be one of: ${ALLOWED_AUDIENCE_TYPES.join(", ")}.`);
        } else {
            data.audienceType = audienceType;
        }
      }
        if(isPinned !== undefined) {
            if(typeof isPinned !== "boolean") {
                errors.push("isPinned must be a boolean.");
            } else {
                data.isPinned = isPinned;
            }
        }

        if(expiresAt !== undefined) {
            if(expiresAt === null || expiresAt === "") {
                data.expiresAt = null;
            } else {
                const date = new Date(expiresAt);
                if(Number.isNaN(date.getTime())) {
                    errors.push("expiresAt must be  a valid date.");
                } else if (date <= new Date()) {
                    errors.push("expiresAt must be a future date.");
                } else {
                    data.expiresAt = date;
                }
            }
        }
        if(targetRoles !== undefined) {
            const normalizedRoles = normalizeStringArray(
                targetRoles, "targetRoles", errors
            );

            for (const role of normalizedRoles) {
                if(!ALLOWED_USER_ROLES.includes(role)) {
                    errors.push(`Invalid role "${role}". Allowed roles: ${ALLOWED_USER_ROLES.join(", ")}.`);
                }
            }
            data.targetRoles = normalizedRoles;
        }

        if(targetSchoolIds !== undefined) {
         data.targetSchoolIds = normalizeStringArray(
            targetSchoolIds, "targetSchoolIds", errors
         );
    }
    if(targetDepartmentIds !== undefined) {
        data.targetDepartmentIds = normalizeStringArray(
            targetDepartmentIds, "targetDepartmentIds", errors
        );
    }
    if(data.audienceType) {
        validateAudienceTargets(
            data.audienceType, {
                targetRoles: data.targetRoles ?? [],
                targetSchoolIds: data.targetSchoolIds ?? [],
                targetDepartmentIds: data.targetDepartmentIds ?? [],
            },
            errors
        );
    }
    if(Object.keys(data).length === 0 && errors.length === 0){
        errors.push("At least one field must be provided for update.");
    }

    if(errors.length > 0) {
        return {valid: false, errors };
    }
    return {valid: true, data };
}

export function validateGetAnnouncements(query) {
    const errors = [];
    const {
         page = "1",
         limit ="10",
         search,
         status,
         audienceType,
         isPinned,
         includeExpired = "false",
    } = query ?? {};

    const pageNumber = Number(page);
    if(!Number.isInteger(pageNumber) || pageNumber < 1) {
        errors.push("Page must be a positive integer.");
    }

    const limitNumber = Number(limit);
    if(!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > 100) {
        errors.push("Limit must be an integer between 1 and 100.");
    }

    let normalizedSearch;
    if(search !== undefined && String(search).trim() !== "") {
        normalizedSearch = String(search).trim();
    }
    let normalizedStatus;
    if(status !== undefined && status !== ""){
        if(!ALLOWED_STATUSES.includes(status)) {
            errors.push(`Status must be one of : ${ALLOWED_STATUSES.join(", ")}.`);
        } else {
            normalizedStatus = status;
        }
    }

    let normalizedAudienceType;
    if(audienceType !== undefined && audienceType !== "") {
        if(!ALLOWED_AUDIENCE_TYPES.includes(audienceType)) {
            errors.push(`Audience type must be one of: ${ALLOWED_AUDIENCE_TYPES.join(", ")}.`);
        } else {
            normalizedAudienceType = audienceType;
        }
    }

    let normalizedIsPinned;
    if(isPinned !== undefined && isPinned !== "") {
        if(isPinned === true || String(isPinned).toLowerCase() === "true") {
            normalizedIsPinned = true;
        } else if(isPinned === false || String(isPinned).toLowerCase() === "false") {
            normalizedIsPinned  = false;
        } else {
            errors.push("isPinned must be true or false.");
        }
    }

let normalizedIncludeExpired = false;
    if(includeExpired !== undefined && includeExpired !== "") {
        if(includeExpired === true || String(includeExpired).toLowerCase() === "true") {
            normalizedIncludeExpired = true;
        } else if(includeExpired === false || String(includeExpired).toLowerCase() === "false"){
            normalizedIncludeExpired = false;
        } else {
      errors.push("includeExpired must be true or false.");
    }
  }

    if(errors.length > 0) {
        return {valid: false, errors };
    }

    return {
        valid: true,
        data: {
            page: pageNumber,
            limit:limitNumber,
            ...(normalizedSearch !== undefined && {search: normalizedSearch }),
            ...(normalizedStatus !== undefined && { status: normalizedStatus }),
            ...(normalizedAudienceType !== undefined && {audienceType: normalizedAudienceType,}),
            ...(normalizedIsPinned !== undefined && {isPinned: normalizedIsPinned }), includeExpired: normalizedIncludeExpired,
        } ,
    };
}