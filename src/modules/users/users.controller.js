import { fromNodeHeaders } from "better-auth/node";

import { validateChangeInitialPassword } from "./users.validation.js";

import { getMyProfile, changeInitialPassword } from "./users.service.js";

export async function getMyProfileController(req, res, next) {
  try {
    const user = await getMyProfile(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function changeInitialPasswordController(req, res, next) {
  try {
    const validation = validateChangeInitialPassword(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Faild.",
        errors: validation.errors,
      });
    }
    const { currentPassword, newPassword } = validation.data;

    const result = await changeInitialPassword({
      userId: req.user.id,
      currentPassword,
      newPassword,
      headers: fromNodeHeaders(req.headers),
      ipAddress: req.ip,
    });

    return res.status(200).json({
        success: true,
        message: result.message,
    })
  } catch (error) {
    next(error);
  }
}
