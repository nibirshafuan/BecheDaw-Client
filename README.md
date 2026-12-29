# BecheDaw.com — Community Buy & Sell Marketplace

BecheDaw is a role-based marketplace for buying and selling pre-owned products. The client is built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, and Lucide icons.

## Main features

- Public marketplace homepage with live categories and approved listings
- Browse listings with backend search, category, condition, price, location, sorting, and pagination controls
- Listing detail pages with order creation and payment checkout handoff
- Better Auth email/password login and registration
- Buyer and seller dashboards, plus admin management dashboards
- Wishlist saved to the authenticated user's MongoDB profile
- Printable order receipts that can be saved as PDF from the browser
- BecheDaw AI Shopping Assistant UI connected to the backend Gemini route
- About, Contact, Category, Payment result, 404, and Unauthorized pages
- Responsive layouts and loading states

## Local development

1. Install Node.js 20+.
2. Install dependencies: `npm install`
3. Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

4. Start the frontend:

```bash
npm run dev
```

5. Open `http://localhost:3000`.

## Production build

```bash
npm run build
npm run start
```

## Backend

The Express API must be running and configured with MongoDB, Better Auth, Gemini, and payment provider environment variables. See the server README for the server environment.

## Test accounts

Use the local accounts created in your own database. Do not publish real passwords or API keys in this README or in GitHub.

## Notes

- Seller access requires submitting an application and admin approval.
- Payment completion is confirmed by the server-side Stripe webhook; the success page does not mark an order paid by itself.
- The Contact form is currently a client-side demo and needs an email/ticket provider to deliver messages.
- Verify production payment currency and gateway availability before enabling live checkout.
