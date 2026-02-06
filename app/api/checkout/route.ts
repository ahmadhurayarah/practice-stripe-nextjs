import Stripe from "stripe";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type CheckoutRequest = {
  currency?: string;
  items?: Array<{
    id?: string;
    name: string;
    description?: string;
    amount: number;
    quantity: number;
  }>;
};

export const POST = async (req: Request) => {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      { error: "Missing STRIPE_SECRET_KEY." },
      { status: 500 }
    );
  }

  const stripe = new Stripe(secretKey, { apiVersion: "2026-01-28.clover" });
  const body = (await req.json()) as CheckoutRequest;
  const currency = body.currency || "usd";
  const items = Array.isArray(body.items) ? body.items : [];

  if (items.length === 0) {
    return NextResponse.json(
      { error: "No items selected." },
      { status: 400 }
    );
  }

  const line_items = items.map((item) => ({
    price_data: {
      currency,
      unit_amount: item.amount,
      product_data: {
        name: item.name,
        description: item.description,
      },
    },
    quantity: item.quantity,
  }));

  const origin = req.headers.get("origin") || "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items,
    success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cancel`,
  });

  return NextResponse.json({ url: session.url });
};
