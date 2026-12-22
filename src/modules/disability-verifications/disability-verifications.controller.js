
import {
  validateCreateDisabilityVerification,
  validateUpdateDisabilityVerification,
  validateGetDisabilityVerificationsQuery,
  validateDisabilityVerificationId,
  validateStudentId,
  validateDeleteDisabilityVerification,
} from "./disability-verifications.validation.js";

import {
  createDisabilityVerification,
  getDisabilityVerifications,
  getDisabilityVerificationById,
  getStudentDisabilityVerification,
  updateDisabilityVerification,
  deleteDisabilityVerification,
} from "./disability-verifications.service.js";

function sendValidationError(res, errors) {
  return res.status(400).json({
    success: false,
    message: "Validation Failed.",
    errors,
  });
}

// 1. Create disability verification
export async function createDisabilityVerificationController(
  req,
  res,
  next
) {
  const validation = validateCreateDisabilityVerification(req.body);

  if (!validation.valid) {
    return sendValidationError(res, validation.errors);
  }

  try {
    const verification = await createDisabilityVerification(
      validation.data,
      req.user.id,
      req.ip
    );

    return res.status(201).json({
      success: true,
      message: "Student disability verification created successfully.",
      data: verification,
    });
  } catch (error) {
    next(error);
  }
}

// 2. Get all disability verifications
export async function getDisabilityVerificationsController(
  req,
  res,
  next
) {
  const validation = validateGetDisabilityVerificationsQuery(req.query);

  if (!validation.valid) {
    return sendValidationError(res, validation.errors);
  }

  try {
    const result = await getDisabilityVerifications(validation.data);

    return res.status(200).json({
      success: true,
      message: "Student disability verifications retrieved successfully.",
      data: result.verifications,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

// 3. Get verification by ID
export async function getDisabilityVerificationByIdController(
  req,
  res,
  next
) {
  const validation = validateDisabilityVerificationId(req.params);

  if (!validation.valid) {
    return sendValidationError(res, validation.errors);
  }

  try {
    const verification = await getDisabilityVerificationById(
      validation.data.id
    );

    return res.status(200).json({
      success: true,
      message: "Student disability verification retrieved successfully.",
      data: verification,
    });
  } catch (error) {
    next(error);
  }
}

// 4. Get verification by student ID
export async function getStudentDisabilityVerificationController(
  req,
  res,
  next
) {
  const validation = validateStudentId(req.params);

  if (!validation.valid) {
    return sendValidationError(res, validation.errors);
  }

  try {
    const verification = await getStudentDisabilityVerification(
      validation.data.studentId
    );

    return res.status(200).json({
      success: true,
      message: verification
        ? "Student disability verification retrieved successfully."
        : "No disability verification found for this student.",
      data: verification,
    });
  } catch (error) {
    next(error);
  }
}

// 5. Update disability verification
export async function updateDisabilityVerificationController(
  req,
  res,
  next
) {
  const paramsValidation = validateDisabilityVerificationId(req.params);

  if (!paramsValidation.valid) {
    return sendValidationError(res, paramsValidation.errors);
  }

  const bodyValidation = validateUpdateDisabilityVerification(req.body);

  if (!bodyValidation.valid) {
    return sendValidationError(res, bodyValidation.errors);
  }

  try {
    const verification = await updateDisabilityVerification(
      paramsValidation.data.id,
      bodyValidation.data,
      req.user.id,
      req.ip
    );

    return res.status(200).json({
      success: true,
      message: "Student disability verification updated successfully.",
      data: verification,
    });
  } catch (error) {
    next(error);
  }
}

// 6. Delete disability verification
export async function deleteDisabilityVerificationController(
  req,
  res,
  next
) {
  const paramsValidation = validateDisabilityVerificationId(req.params);

  if (!paramsValidation.valid) {
    return sendValidationError(res, paramsValidation.errors);
  }

  const bodyValidation = validateDeleteDisabilityVerification(req.body);

  if (!bodyValidation.valid) {
    return sendValidationError(res, bodyValidation.errors);
  }

  try {
    const verification = await deleteDisabilityVerification(
      paramsValidation.data.id,
      req.user.id,
      req.ip,
      bodyValidation.data.reason
    );

    return res.status(200).json({
      success: true,
      message: "Student disability verification deleted successfully.",
      data: verification,
    });
  } catch (error) {
    next(error);
  }
}
