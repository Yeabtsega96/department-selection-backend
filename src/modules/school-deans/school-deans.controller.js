import { 
    validateCreateSchoolDeanAssignment,
    validateGetSchoolDeans,
} from './school-deans.validation.js';
import { 
    createSchoolDeanAssignment,
    getSchoolDeanById,
    getSchoolDeans,
} from "./school-deans.service.js";

export async function createSchoolDeanAssignmentController(req, res, next) {
    try {
        const validation = validateCreateSchoolDeanAssignment(req.body);

        if(!validation.valid) {
            return res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: validation.errors,
            });
        }  

        const assignment = await createSchoolDeanAssignment({
                  data: validation.data,
                  assignedBy: req.user.id,
        });
           return res.status(201).json({
            success: true,
            message: "School Dean assigned successfully.",
             data: assignment,
            });
         }  catch (error) {
        next(error);
    }
}

 export async function getSchoolDeansController(req, res, next) {
        try {
            const validation = validateGetSchoolDeans(req.query);

            if(!validation.valid) {
                return res.status(400).json({
                    success: false,
                    message: "Validation failed.",
                    errors: validation.errors,
                });
            }

            const result = await getSchoolDeans(validation.data);
            return res.status(200).json({
                success: true,
                count: result.data.length,
                data: result.data,
                pagination: result.pagination,
            });
        } catch (error) {
       next(error);
        }
 }

   export async function getSchoolDeanByIdController(req, res, next) {
      try {
        const schoolDean = await getSchoolDeanById(req.params.id);

        return res.status(200).json({
            success: true,
            data: schoolDean
        });
      } catch(error){
        next(error);
      }
   }