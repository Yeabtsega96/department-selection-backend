
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export function validateChangeInitialPassword(body) {
  const errors = [];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      valid: false,
      errors: ["Request body must be a valid object."],
    };
  }

  const { currentPassword, newPassword } = body;

  if (
    typeof currentPassword !== "string" ||
    currentPassword.length === 0
  ) {
    errors.push("Current password is required.");
  }

  if (
    typeof newPassword !== "string" ||
    newPassword.length < MIN_PASSWORD_LENGTH
  ) {
    errors.push(
      `New password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
    );
  } else if (newPassword.length > MAX_PASSWORD_LENGTH) {
    errors.push(
      `New password cannot exceed ${MAX_PASSWORD_LENGTH} characters.`
    );
  }

  if (
    typeof currentPassword === "string" &&
    typeof newPassword === "string" &&
    currentPassword === newPassword
  ) {
    errors.push(
      "New password must be different from the current password."
    );
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  return {
    valid: true,
    data: {
      currentPassword,
      newPassword,
    },
  };
}
