
import {
  validateStudentReportParams,
  validateStudentAcademicReportQuery,
} from "./student-reports.validation.js";

import {
  getStudentReportSummary,
  getStudentAcademicReport,
  getStudentAllocationReport,
  getStudentPreferenceReport,
  getStudentDemographicReport,
  getStudentDisabilityReport,
  getStudentDetailReport,
} from "./student-reports.service.js";

// --------------------------------------------------
// Shared parameter validation
// --------------------------------------------------

function validateReportParams(req, res) {
  const validation = validateStudentReportParams(
    req.params,
  );

  if (!validation.valid) {
    res.status(400).json({
      success: false,
      message: "Validation Failed.",
      errors: validation.errors,
    });

    return null;
  }

  return validation.data;
}

// --------------------------------------------------
// 1. Student Summary Report
// --------------------------------------------------

export async function getStudentReportSummaryController(
  req,
  res,
  next,
) {
  try {
    const report = await getStudentReportSummary();

    return res.status(200).json({
      success: true,
      message: "Student summary report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// 2. Student Academic Report
// --------------------------------------------------

export async function getStudentAcademicReportController(
  req,
  res,
  next,
) {
  const validation =
    validateStudentAcademicReportQuery(req.query);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed.",
      errors: validation.errors,
    });
  }

  try {
    const report = await getStudentAcademicReport(
      validation.data.academicYearId,
    );

    return res.status(200).json({
      success: true,
      message: "Student academic report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// 3. Student Allocation Report
// --------------------------------------------------

export async function getStudentAllocationReportController(
  req,
  res,
  next,
) {
  const params = validateReportParams(req, res);

  if (!params) return;

  try {
    const report = await getStudentAllocationReport(
      params.selectionPeriodId,
    );

    return res.status(200).json({
      success: true,
      message: "Student allocation report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// 4. Student Preference Report
// --------------------------------------------------

export async function getStudentPreferenceReportController(
  req,
  res,
  next,
) {
  const params = validateReportParams(req, res);

  if (!params) return;

  try {
    const report = await getStudentPreferenceReport(
      params.selectionPeriodId,
    );

    return res.status(200).json({
      success: true,
      message: "Student preference report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// 5. Student Demographic Report
// --------------------------------------------------

export async function getStudentDemographicReportController(
  req,
  res,
  next,
) {
  try {
    const report = await getStudentDemographicReport();

    return res.status(200).json({
      success: true,
      message: "Student demographic report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// 6. Student Disability Report
// --------------------------------------------------

export async function getStudentDisabilityReportController(
  req,
  res,
  next,
) {
  try {
    const report = await getStudentDisabilityReport();

    return res.status(200).json({
      success: true,
      message: "Student disability report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// 7. Individual Student Report
// --------------------------------------------------

export async function getStudentDetailReportController(
  req,
  res,
  next,
) {
  const params = validateReportParams(req, res);

  if (!params) return;

  try {
    const report = await getStudentDetailReport(
      params.studentId,
    );

    return res.status(200).json({
      success: true,
      message: "Student detail report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}
