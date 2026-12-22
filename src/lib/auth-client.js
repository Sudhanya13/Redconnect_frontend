import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields({
      user: {
        bloodGroup: { type: "string" },
        state: { type: "string" },
        district: { type: "string" },
        subdistrict: { type: "string" },
        status: { type: "string" },
      },
    }),
  ],
});
