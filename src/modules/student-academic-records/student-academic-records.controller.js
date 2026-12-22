import {
  validateCreateStudentAcademicRecord,
  validateUpdateStudentAcademicRecord,
} from "./student-academic-records.validation.js";

import {
  createStudentAcademicRecord,
  getStudentAcademicRecords,
  getStudentAcademicRecordById,
  updateStudentAcademicRecord,
  getStudentAcademicRecordCorrections,
} from "./student-academic-records.service.js";

export async function createStudentAcademicRecordController(req, res, next) {
  try {
    // 1. Validate request body
    const validation = validateCreateStudentAcademicRecord(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }

    // 2. Get authenticated coordinator ID
    const recordedBy = req.user.id;

    // 3. Create academic record
    const academicRecord = await createStudentAcademicRecord(
      validation.data,
      recordedBy,
      req.ip
    );

    // 4. Return response
    return res.status(201).json({
      success: true,
      message: "Academic record created successfully.",
      data: academicRecord,
    });
  } catch (error) {
    next(error);
  }
}

export async function getStudentAcademicRecordsController(req, res, next) {
  try {
    const {
      page,
      limit,
      universityStudentId,
      academicYearId,
      semester,
      search,
    } = req.query;

    const result = await getStudentAcademicRecords({
      page,
      limit,
      universityStudentId,
      academicYearId,
      semester,
      search,
    });

    return res.status(200).json({
      success: true,
      message: "Student academic records retrieved successfully.",
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getStudentAcademicRecordByIdController(req, res, next) {
  try {
    const { id } = req.params;
    const academicRecord = await getStudentAcademicRecordById(id);

    return res.status(200).json({
      success: true,
      message: "Student academic record retrieved successfully.",
      data: academicRecord,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateStudentAcademicRecordController(req, res, next) {
  try {
    const validation = validateUpdateStudentAcademicRecord(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }

    const { id } = req.params;
    const correctedBy = req.user.id;
    const updatedRecord = await updateStudentAcademicRecord(
      id,
      validation.data,
      correctedBy,
      req.ip
    );

    return res.status(200).json({
      success: true,
      message: "Student academic record updated successfully.",
      data: updatedRecord,
    });
  } catch (error) {
    next(error);
  }
}


export async function getStudentAcademicRecordCorrectionsController(req, res, next) {
    try {
        const { id } = req.params;
        const corrections = await getStudentAcademicRecordCorrections(id);  

        return res.status(200).json({
            success: true,
            message: "Student academic record corrections retrieved successfully.",
            data: corrections,
        });
    } catch (error) {
        next(error);
    }
}