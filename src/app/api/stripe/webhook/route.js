import { stripe } from "@/lib/stripe";
import { recordPaidFund } from "@/lib/record-fund";

export const runtime = "nodejs";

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

  try {
    const checkoutSession = event.data.object;
    await recordPaidFund(
      checkoutSession,
      Number.isInteger(event.created)
        ? new Date(event.created * 1000)
        : new Date(),
    );
    return Response.json({ received: true });
  } catch (error) {
    console.error("Failed to save Stripe contribution:", error);
    return Response.json(
      { error: "Unable to save the contribution." },
      { status: 500 },
    );
  }
}