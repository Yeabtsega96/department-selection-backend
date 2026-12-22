import { 
    validateCreateDepartmentHeadAssignment, 
    validateGetDepartmentHeads
} from "./department-heads.validation.js";

import { 
    createDepartmentHeadAssignment, 
    getDepartmentHeadById, 
    getDepartmentHeads,
} from "./department-heads.service.js";


// Create Department Head assignment
export async function createDepartmentHeadAssignmentController(req, res, next) {
  try {
    const validation = validateCreateDepartmentHeadAssignment(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }

    const assignment = await createDepartmentHeadAssignment({
      data: validation.data,
      assignedBy: req.user.id,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Department Head assigned successfully.",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
}

// Get all Department Heads
export async function getDepartmentHeadsController(req, res, next) {
  try {
    const validation = validateGetDepartmentHeads(req.query);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }

    const result = await getDepartmentHeads(validation.data);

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

// Get Department Head by ID
export async function getDepartmentHeadByIdController(req, res, next) {
  try {
    const departmentHead = await getDepartmentHeadById(req.params.id);

    return res.status(200).json({
      success: true,
      data: departmentHead,
    });
  } catch (error) {
    next(error);
  }
}
