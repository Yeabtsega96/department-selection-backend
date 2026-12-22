import {
  validateCreateSelectionPeriod,
  validateUpdateSelectionPeriod,
  validateGetSelectionPeriods,
  validateSelectionPeriodId,
} from "./selection-periods.validation.js";

import {
  createSelectionPeriod,
  updateSelectionPeriod,
  getSelectionPeriodById,
  getSelectionPeriods,
  publishSelectionPeriod,
  openSelectionPeriod,
  closeSelectionPeriod,
  completeSelectionPeriod,
  cancelSelectionPeriod,
  deleteSelectionPeriod,
} from "./selection-periods.service.js";

export async function createSelectionPeriodController(req, res, next) {
  try {
    const validation = validateCreateSelectionPeriod(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const selectionPeriod = await createSelectionPeriod({
      ...validation.data,
      userId: req.user.id,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Selection period created successfully.",
      data: selectionPeriod,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateSelectionPeriodController(req, res, next) {
  try {
    const idValidation = validateSelectionPeriodId(req.params.id);
    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Selection period ID validation failed.",
        errors: idValidation.errors,
      });
    }

    const validation = validateUpdateSelectionPeriod(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const selectionPeriod = await updateSelectionPeriod(
      idValidation.data.id,
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Selection period updated successfully.",
      data: selectionPeriod,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSelectionPeriodByIdController(req, res, next) {
  try {
    const validation = validateSelectionPeriodId(req.params.id);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Selection period ID validation failed.",
        errors: validation.errors,
      });
    }

    const selectionPeriod = await getSelectionPeriodById(validation.data.id);

    return res.status(200).json({
      success: true,
      message: "Selection period retrieved successfully.",
      data: selectionPeriod,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSelectionPeriodsController(req, res, next) {
  try {
    const validation = validateGetSelectionPeriods(req.query);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await getSelectionPeriods(validation.data);

    return res.status(200).json({
      success: true,
      message: "Selection periods retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function publishSelectionPeriodController(req, res, next) {
  try {
    const validation = validateSelectionPeriodId(req.params.id);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Selection period ID validation failed.",
        errors: validation.errors,
      });
    }

    const selectionPeriod = await publishSelectionPeriod(
      validation.data.id,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Selection period published successfully.",
      data: selectionPeriod,
    });
  } catch (error) {
    next(error);
  }
}

export async function openSelectionPeriodController(req, res, next) {
  try {
    const validation = validateSelectionPeriodId(req.params.id);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Selection period ID validation failed.",
        errors: validation.errors,
      });
    }

    const selectionPeriod = await openSelectionPeriod(
      validation.data.id,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Selection period opened successfully.",
      data: selectionPeriod,
    });
  } catch (error) {
    next(error);
  }
}

export async function closeSelectionPeriodController(req, res, next) {
  try {
    const validation = validateSelectionPeriodId(req.params.id);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Selection period ID validation failed.",
        errors: validation.errors,
      });
    }

    const selectionPeriod = await closeSelectionPeriod(
      validation.data.id,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Selection period closed successfully.",
      data: selectionPeriod,
    });
  } catch (error) {
    next(error);
  }
}

export async function completeSelectionPeriodController(req, res, next) {
  try {
    const validation = validateSelectionPeriodId(req.params.id);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Selection period ID validation failed.",
        errors: validation.errors,
      });
    }

    const selectionPeriod = await completeSelectionPeriod(
      validation.data.id,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Selection period completed successfully.",
      data: selectionPeriod,
    });
  } catch (error) {
    next(error);
  }
}

export async function cancelSelectionPeriodController(req, res, next) {
  try {
    const validation = validateSelectionPeriodId(req.params.id);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Selection period ID validation failed.",
        errors: validation.errors,
      });
    }

    const selectionPeriod = await cancelSelectionPeriod(
      validation.data.id,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Selection period cancelled successfully.",
      data: selectionPeriod,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteSelectionPeriodController(req, res, next) {
  try {
    const validation = validateSelectionPeriodId(req.params.id);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Selection period ID validation failed.",
        errors: validation.errors,
      });
    }

    await deleteSelectionPeriod(validation.data.id, req.user.id, req.ip);

    return res.status(200).json({
      success: true,
      message: "Selection period deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
