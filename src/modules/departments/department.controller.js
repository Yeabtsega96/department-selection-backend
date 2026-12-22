import {
  validateCreateDepartment,
  validateUpdateDepartment,
  validateDepartmentHeadUpdateDepartment,
} from "./department.validation.js";
import {
  createDepartment,
  updateDepartment,
  updateDepartmentByHead,
  getDepartments,
  getDepartmentById,
  getMyDepartment,
  deactivateDepartment,
  deleteDepartment,
  getAllDepartments,
  activateDepartment,
} from "./department.service.js";

export async function getDepartmentsController(req, res, next) {
  try {
    const departments = await getDepartments();

    return res.status(200).json({
      success: true,
      count: departments.length,
      data: departments,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllDepartmentsController(req, res, next) {
  try {
    const departments = await getAllDepartments();

    res.status(200).json({
      success: true,
      message: "Departments retrieved successfully.",
      data: departments,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDepartmentByIdController(req, res, next) {
  try {
    const department = await getDepartmentById(req.params.id);

    res.status(200).json({
      success: true,
      data: department,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyDepartmentController(req, res, next) {
  try {
    const department = await getMyDepartment(req.user.id);

    return res.status(200).json({
      success: true,
      data: department,
    });
  } catch (error) {
    next(error);
  }
}

export async function createDepartmentController(req, res, next) {
  try {
    const validation = validateCreateDepartment(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }
    // create department
    const department = await createDepartment(
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(201).json({
      success: true,
      message: "Department created successfully.",
      data: department,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateDepartmentController(req, res, next) {
  try {
    const validation = validateUpdateDepartment(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }
    const department = await updateDepartment(
      req.params.id,
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Department updated successfully.",
      data: department,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateDepartmentByHeadController(req, res, next) {
  try {
    const validation = validateDepartmentHeadUpdateDepartment(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }
    const department = await updateDepartmentByHead(
      req.user.id,
      validation.data,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Department information updated successfully.",
      data: department,
    });
  } catch (error) {
    next(error);
  }
}

export async function deactivateDepartmentController(req, res, next) {
  try {
    const department = await deactivateDepartment(
      req.params.id,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Department deactivated successfully.",
      data: department,
    });
  } catch (error) {
    next(error);
  }
}

export async function activateDepartmentController(req, res, next) {
  try {
    const department = await activateDepartment(
      req.params.id,
      req.user.id,
      req.ip,
    );

    res.status(200).json({
      success: true,
      message: "Department activated successfully.",
      data: department,
    });
  } catch (error) {
    next(error);
  }
}

// Permanently delete department
export async function deleteDepartmentController(req, res, next) {
  try {
    await deleteDepartment(req.params.id, req.user.id, req.ip);

    return res.status(200).json({
      success: true,
      message: "Department permanently deleted.",
    });
  } catch (error) {
    next(error);
  }
}
