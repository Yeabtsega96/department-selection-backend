import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";

// Use Better Auth's standard Admin plugin permissions.
export const ac = createAccessControl(defaultStatements);

// Define the permissions for each university role.
export const roles = {
  ADMIN: ac.newRole({
    user: ["create", "set-role", "set-password"],
  }),
  DEAN: ac.newRole({
    user: [],
  }),

  COORDINATOR: ac.newRole({
    user: ["create", "set-role", "set-password"],
  }),

  DEPARTMENT_HEAD: ac.newRole({
    user: [],
  }),

  STUDENT: ac.newRole({
    user: [],
  }),
  SCIENTIFIC_DIRECTOR: ac.newRole({
    user: [],
  })
};
