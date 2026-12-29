import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../config/auth.js";

export async function requireAuth(req, res, next) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    // 1. Check whether a valid session exists
    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
        requestId: req.requestId,
      });
    }

    const user = session.user;

    // 2. Check whether the account is active
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Please contact support.",
        requestId: req.requestId,
      });
    }

    // 3. Check whether the account is banned
    if (user.banned === true) {
      return res.status(403).json({
        success: false,
        message: "Your account is restricted. Please contact support.",
        requestId: req.requestId,
      });
    }

    // 4. Attach authenticated user and session
    req.user = user;
    req.session = session.session;

    return next();
  } catch (error) {
    return next(error);
  }
}