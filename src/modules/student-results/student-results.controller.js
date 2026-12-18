
import {
  getMyPublishedAllocation,
  getMyAllocationResultDetails,
  getMyAllocationHistory,
} from "./student-results.service.js";

// Get student's latest published allocation
export async function getMyPublishedAllocationController(req, res, next) {
  try {
    const studentUserId = req.user.id;

    const data = await getMyPublishedAllocation(studentUserId);

    return res.status(200).json({
      success: true,
      message: "Your published allocation result retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

// Get student's published allocation result details
export async function getMyAllocationResultDetailsController(req, res, next) {
  try {
    const studentUserId = req.user.id;

    const data = await getMyAllocationResultDetails(studentUserId);

    return res.status(200).json({
      success: true,
      message: "Your allocation result details retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

// Get student's published allocation history
export async function getMyAllocationHistoryController(req, res, next) {
  try {
    const studentUserId = req.user.id;

    const data = await getMyAllocationHistory(studentUserId);

    return res.status(200).json({
      success: true,
      message: "Your published allocation history retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}
