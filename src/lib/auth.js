// import { betterAuth } from "better-auth";

// // database mongodb --
// export const auth = betterAuth({
//   //...other options
//   emailAndPassword: {
//     enabled: true,
//   },
//   socialProviders: {
//     github: {
//       //   clientId: process.env.GITHUB_CLIENT_ID as string,
//       //   clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
//     },
//   },
// });
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGO_URI);
const db = client.db("Redconnect");

export const auth = betterAuth({
  baseURL: process.env.CLIENT_URL,
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      bloodGroup: {
        type: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
        required: true,
      },
      state: {
        type: "string",
        required: true,
      },
      district: {
        type: "string",
        required: true,
      },
      subdistrict: {
        type: "string",
        required: true,
      },
      status: {
        type: ["active", "blocked"],
        required: false,
        defaultValue: "active",
        input: false,
      },
      role: {
        type: ["admin", "donor", "volunteer"],
        // user cannot provide the role at the time of registration
        input: false,
        defaultValue: "donor",
      },
    },
  },
});
