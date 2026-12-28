
import { getDepartmentHeadDashboard } from "./department-head-dashboard.service.js";

export async function getDepartmentHeadDashboardController(req, res, next) {
  try {
    const userId = req.user.id;

    const dashboard = await getDepartmentHeadDashboard(userId);

    return res.status(200).json({
      success: true,
      message: "Department head dashboard retrieved successfully.",
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
}
