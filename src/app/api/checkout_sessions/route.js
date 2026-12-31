import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";

export async function POST(request) {
  const userSession = await auth.api.getSession({ headers: await headers() });
  if (!userSession) {
    return NextResponse.json(
      { error: "Please sign in before making a contribution." },
      { status: 401 },
    );
  }

  const supportedRoles = ["admin", "donor", "volunteer"];
  const role = supportedRoles.includes(userSession.user.role)
    ? userSession.user.role
    : "donor";
  const email = userSession.user.email;
  if (!email) {
    return NextResponse.json(
      { error: "Your account email is unavailable." },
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
    return NextResponse.json(
      { error: "Your account role cannot access funding." },
      { status: 403 },
    );
  }

  let amount;
  try {
    const body = await request.json();
    amount = body?.amount;
  } catch {
    return NextResponse.json(
      { error: "Please provide a valid donation amount." },
      { status: 400 },
    );
  }

  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 100000) {
    return NextResponse.json(
      { error: "Invalid donation amount" },
      { status: 400 },
    );
  }

  try {
    const configuredOrigin = process.env.CLIENT_URL;
    const origin = configuredOrigin
      ? new URL(configuredOrigin).origin
      : new URL(request.url).origin;

    const checkoutSession = await stripe.checkout.sessions.create({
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
      customer_email: email,
      client_reference_id: userSession.user.id,

      success_url: `${origin}${fundingPath}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${fundingPath}?canceled=1`,

      metadata: {
        purpose: "redconnect_donation",
        donorName: userSession.user.name || email,
        donorEmail: email,
        donorRole: role,
      },
    });

    return NextResponse.json({
      url: checkoutSession.url,
    });
  } catch (err) {
    console.error("Stripe Error:", err);

    return NextResponse.json(
      { error: "Unable to create checkout session" },
      { status: 500 },
    );
  }
}
