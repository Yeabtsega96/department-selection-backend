import {
  validateCreateSchool,
  validateGetSchoolsQuery,
  validateUpdateSchool,
  validateUpdateSchoolStatus,
} from "./school.validation.js";
import {
  createSchool,
  getSchools,
  getSchoolById,
  updateSchool,
  updateSchoolStatus,
  deleteSchool,
} from "./school.service.js";

export async function createSchoolController(req, res, next) {
  const validation = validateCreateSchool(req.body);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: validation.errors,
    });
  }

  try {
    const school = await createSchool(validation.data, req.user.id, req.ip);

    return res.status(201).json({
      success: true,
      message: "School created successfully.",
      data: school,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSchoolsController(req, res, next) {
  const validation = validateGetSchoolsQuery(req.query);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: "Invalid query parameters.",
      errors: validation.errors,
    });
  }

  try {
    const result = await getSchools(validation.query);

    return res.status(200).json({
      success: true,
      message: "Schools retrieved successfully.",
      data: result.schools,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSchoolByIdController(req, res, next) {
  try {
    const school = await getSchoolById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "School retrieved successfully.",
      data: school,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateSchoolController(req, res, next) {
  const validation = validateUpdateSchool(req.body);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: validation.errors,
    });
  }

  try {
    const school = await updateSchool(
      req.params.id,
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "School updated successfully.",
      data: school,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateSchoolStatusController(req, res, next) {
  const validation = validateUpdateSchoolStatus(req.body);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: validation.errors,
    });
  }

  try {
    const school = await updateSchoolStatus(
      req.params.id,
      validation.data.isActive,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: `School ${
        validation.data.isActive ? "activated" : "deactivated"
      } successfully.`,
      data: school,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteSchoolController(req, res, next) {
  try {
    const deleted = await deleteSchool(req.params.id, req.user.id, req.ip);

    return res.status(200).json({
      success: true,
      message: "School deleted successfully.",
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
}
