/**
 * Server-side Stripe client singleton.
 * Only import this in server-side code (API routes, Server Components).
 */

import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  throw new Error(
    "STRIPE_SECRET_KEY environment variable is not set. " +
      "Get your key from https://dashboard.stripe.com/test/apikeys",
  );
}

export const stripe = new Stripe(stripeSecretKey);
