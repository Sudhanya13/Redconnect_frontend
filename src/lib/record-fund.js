import "server-only";

import { MongoClient } from "mongodb";

let fundsCollectionPromise;

async function getFundsCollection() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not configured.");
  }

  if (!fundsCollectionPromise) {
    const client = new MongoClient(uri);
    fundsCollectionPromise = client
      .connect()
      .then(() => client.db("Redconnect").collection("funds"))
      .catch((error) => {
        fundsCollectionPromise = undefined;
        throw error;
      });
  }

  return fundsCollectionPromise;
}

function isDuplicateKeyError(error) {
  return error && typeof error === "object" && "code" in error && error.code === 11000;
}

export async function recordPaidFund(checkoutSession, paidAt = new Date()) {
  if (
    checkoutSession.mode !== "payment" ||
    checkoutSession.metadata?.purpose !== "redconnect_donation" ||
    checkoutSession.payment_status !== "paid"
  ) {
    return false;
  }

  const amountPaise = checkoutSession.amount_total;
  const stripeSessionId = checkoutSession.id;
  const donorEmail =
    checkoutSession.metadata?.donorEmail ||
    checkoutSession.customer_details?.email ||
    checkoutSession.customer_email;
  const donorName =
    checkoutSession.metadata?.donorName ||
    checkoutSession.customer_details?.name ||
    donorEmail;
  const requestedRole = checkoutSession.metadata?.donorRole;
  const donorRole = ["admin", "donor", "volunteer"].includes(requestedRole)
    ? requestedRole
    : "donor";

  if (
    !Number.isSafeInteger(amountPaise) ||
    amountPaise < 100 ||
    amountPaise > 10000000 ||
    checkoutSession.currency !== "inr" ||
    typeof donorEmail !== "string" ||
    !donorEmail.trim() ||
    typeof donorName !== "string" ||
    !donorName.trim() ||
    typeof stripeSessionId !== "string" ||
    !stripeSessionId.startsWith("cs_")
  ) {
    throw new Error("Stripe checkout session has invalid RedConnect donation details.");
  }

  const funds = await getFundsCollection();
  await funds.createIndex(
    { stripeSessionId: 1 },
    {
      name: "unique_stripe_checkout_session",
      unique: true,
      partialFilterExpression: { stripeSessionId: { $type: "string" } },
    },
  );

  try {
    await funds.updateOne(
      { stripeSessionId },
      {
        $setOnInsert: {
          amount: amountPaise / 100,
          amountPaise,
          currency: "INR",
          donorName: donorName.trim(),
          donorEmail: donorEmail.trim().toLowerCase(),
          role: donorRole,
          userId:
            typeof checkoutSession.client_reference_id === "string"
              ? checkoutSession.client_reference_id
              : "",
          paymentStatus: "paid",
          stripeSessionId,
          stripePaymentIntentId:
            typeof checkoutSession.payment_intent === "string"
              ? checkoutSession.payment_intent
              : checkoutSession.payment_intent?.id || "",
          createdAt: paidAt,
        },
      },
      { upsert: true },
    );
  } catch (error) {
    if (!isDuplicateKeyError(error)) {
      throw error;
    }

    if (!(await funds.findOne({ stripeSessionId }))) {
      throw error;
    }
  }

  return true;
}
