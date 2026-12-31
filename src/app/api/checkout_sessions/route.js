import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

export async function POST(request) {
  try {
    const { amount, role } = await request.json();

    if (!Number.isInteger(amount) || amount < 1 || amount > 100000) {
      return NextResponse.json(
        { error: "Invalid donation amount" },
        { status: 400 },
      );
    }

    const fundingPaths = {
      admin: "/dashboard/admin/funding",
      donor: "/dashboard/donor/funding",
      volunteer: "/dashboard/volunteer/funding",
    };
    const fundingPath = fundingPaths[role];
    if (!fundingPath) {
      return NextResponse.json({ error: "Invalid dashboard role" }, { status: 400 });
    }

    const origin = new URL(request.url).origin;

    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: "inr",

            product_data: {
              name: "RedConnect Donation",
              description: "Donation to support RedConnect",
            },

            // Convert rupees into paise
            unit_amount: amount * 100,
          },

          quantity: 1,
        },
      ],

      mode: "payment",

      success_url: `${origin}${fundingPath}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${fundingPath}?canceled=1`,

      metadata: {
        purpose: "redconnect_donation",
      },
    });

    return NextResponse.json({
      url: session.url,
    });
  } catch (err) {
    console.error("Stripe Error:", err);

    return NextResponse.json(
      { error: "Unable to create checkout session" },
      { status: 500 },
    );
  }
}
