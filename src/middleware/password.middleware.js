export function requirePasswordChanged(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
      requestId: req.requestId,
    });
  }

  if (req.user.mustChangePassword === true) {
    return res.status(403).json({
      success: false,
      message: "You must change your initial password before accessing this resource.",
      code: "PASSWORD_CHANGE_REQUIRED",
      requestId: req.requestId,
    });
  }

  return next();
}