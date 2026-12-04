export function validateCreateSchool(body){

const errors =[];
const { code, name, description, vision, mission, objectives, isActive} = body ?? {};
   if(typeof code !== "string" || code.trim().length < 2){
    errors.push("School code must be at least 2 characters long.");
   }
  if(typeof name !== "string" || name.trim().length < 2){
    errors.push("School name must be at least 2 characters long.");
  }

     for (const [field, value] of [
           ["description", description],
           ["vision", vision],
           ["mission", mission],
           ["objectives", objectives],
     ]){
        if (value !== undefined && value !== null && typeof value !== "string"){
            errors.push(`${field} must be a string.`);
        }
     }


     if(isActive !== undefined && typeof isActive !== "boolean"){
        errors.push("isActive must be a boolean.")
     }
   
     if(errors.length > 0){
        return {valid: false, errors};
     }

     const normalizeOptionalText = (val) =>
        val === undefined || val === null ? null : val.trim() || null;

     return {
        valid: true,
        data:{
            code: code.trim().toUpperCase(),
            name: name.trim(),
            description: normalizeOptionalText(description),
            vision: normalizeOptionalText(vision),
            mission: normalizeOptionalText(mission),
            objectives: normalizeOptionalText(objectives),
            isActive: isActive ?? true
        },
     };
}

export function validateGetSchoolsQuery(query){
        const errors = [];
        const {page = "1", limit = "10",search, isActive } = query ?? {};

        const parsedPage = Number.parseInt(page, 10);
        const parsedLimit = Number.parseInt(limit, 10);

        if(Number.isNaN(parsedPage) || parsedPage < 1){
            errors.push("page must be a positive integer.")
        }
        if(Number.isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 100){
            errors.push("limit must be an integer between 1 and 100.");
        }
        let parsedIsActive;
        if(isActive !== undefined && isActive !== ""){
            if(isActive === "true"){
                parsedIsActive = true;
            } else if(isActive === "false"){
                parsedIsActive = false;
            } else {
                errors.push("isActive query parameter must be 'true' or 'false' . ");
            }
        }
        if(search !== undefined && typeof search !== "string"){
            errors.push("Search must be a string.")
        }
        if(errors.length > 0){
            return {valid : false, errors};
        }
        return {
            valid :true,
            query:{
                   page: parsedPage,
                   limit:parsedLimit,
                   search: search?.trim() || undefined,
                   isActive: parsedIsActive,
            },

        };
}

export function validateUpdateSchool(body){
         const errors = [];
         const {code, name, description, vision, mission, objectives} = body ?? {};
         const data = {};
         if(code !== undefined){
            if(typeof code !== "string" || code.trim().length < 2){
               errors.push("School code must be at least a 2 characters long.")
            } else {
                data.code = code.trim().toUpperCase();
            }
         }

         if(name !== undefined) {
            if(typeof name !== "string" || name.trim().length < 2){
                errors.push("School name must be at least 2 characters long.")
            } else {
                data.name = name.trim();
            }
         }

         for (const [field, value] of [
            ["description", description],
            ["vision", vision],
            ["mission", mission],
            ["objectives", objectives],
         ]){
            if(value !== undefined) {
                if(value !== null && typeof value !== "string"){
                    errors.push(`${field} must be a string or null.`);
                } else {
                    data[field] = value === null ? null : value.trim() || null ;
                }
            }
         }
         if(Object.keys(data).length === 0){
            errors.push("At least one school field must be  be provided to update.");
         }

         if(errors.length > 0){
            return { valid: false ,errors};
         }

         return {valid: true, data};
}

export function validateUpdateSchoolStatus(body){
     const errors = [];
     const { isActive } = body ?? {};

    if(typeof isActive !== "boolean"){
        errors.push("isActive must be a boolean.");
    }

    if(errors.length > 0){
        return {valid :false ,errors}
    }
    return {
        valid: true,
        data: { isActive },
    };
}