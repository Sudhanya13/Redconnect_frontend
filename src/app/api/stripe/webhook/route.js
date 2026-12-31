import { MongoClient } from "mongodb";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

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

export async function POST(request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not configured.");
    return Response.json(
      { error: "Stripe webhook is not configured." },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  let event;
  try {
    const payload = await request.text();
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);
    return Response.json({ error: "Invalid Stripe webhook signature." }, { status: 400 });
  }

  if (
    event.type !== "checkout.session.completed" &&
    event.type !== "checkout.session.async_payment_succeeded"
  ) {
    return Response.json({ received: true });
  }

  const checkoutSession = event.data.object;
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
    checkoutSession.mode !== "payment" ||
    checkoutSession.metadata?.purpose !== "redconnect_donation" ||
    checkoutSession.payment_status !== "paid"
  ) {
    return Response.json({ received: true });
  }

  const amountPaise = checkoutSession.amount_total;
  const stripeSessionId = checkoutSession.id;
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
    console.error("Stripe checkout session has invalid RedConnect donation details.", {
      stripeSessionId,
    });
    return Response.json({ error: "Invalid donation session details." }, { status: 400 });
  }

  try {
    const funds = await getFundsCollection();
    await funds.createIndex(
      { stripeSessionId: 1 },
      {
        name: "unique_stripe_checkout_session",
        unique: true,
        partialFilterExpression: { stripeSessionId: { $type: "string" } },
      },
    );

    await funds.updateOne(
      { stripeSessionId },
      {
        $setOnInsert: {
          amount: amountPaise / 100,
          amountPaise,
          currency: checkoutSession.currency?.toUpperCase() || "INR",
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
          createdAt: Number.isInteger(event.created)
            ? new Date(event.created * 1000)
            : new Date(),
        },
      },
      { upsert: true },
    );

    return Response.json({ received: true });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      try {
        const funds = await getFundsCollection();
        if (await funds.findOne({ stripeSessionId })) {
          return Response.json({ received: true });
        }
      } catch (verificationError) {
        console.error("Failed to verify duplicate Stripe contribution:", verificationError);
        return Response.json(
          { error: "Unable to verify the contribution." },
          { status: 500 },
        );
      }
    }
    console.error("Failed to save Stripe contribution:", error);
    return Response.json(
      { error: "Unable to save the contribution." },
      { status: 500 },
    );
  }
}