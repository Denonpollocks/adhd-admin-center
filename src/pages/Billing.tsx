import type { Tier } from '../types/database';

const PLANS: { tier: Tier; name: string; price: string; description: string }[] = [
  { tier: 'beginner', name: 'Beginner', price: 'Free', description: 'Start your wellness journey' },
  { tier: 'premium', name: 'Premium', price: '$9.99/mo', description: 'Unlock advanced features' },
  { tier: 'pro', name: 'Pro', price: '$19.99/mo', description: 'Professional wellness toolkit' },
];

export function Billing() {
  const stripeKey = typeof import.meta !== 'undefined' && import.meta.env?.VITE_STRIPE_PUBLISHABLE_KEY;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Billing & Plans</h1>

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Subscription tiers</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.tier}
              className="rounded-lg border border-gray-200 bg-white p-4 shadow"
            >
              <h3 className="font-semibold text-gray-900 capitalize">{plan.name}</h3>
              <p className="text-lg font-medium text-indigo-600 mt-1">{plan.price}</p>
              <p className="text-sm text-gray-600 mt-2">{plan.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Payment provider (Stripe)</h2>
        <p className="text-sm text-gray-600 mb-4">
          To enable automatic billing, add your Stripe publishable key to <code className="bg-gray-100 px-1 rounded">.env</code> as{' '}
          <code className="bg-gray-100 px-1 rounded">VITE_STRIPE_PUBLISHABLE_KEY</code>. Webhooks for subscription events should be handled by a Supabase Edge Function or a small server; this dashboard does not process payments.
        </p>
        {stripeKey ? (
          <p className="text-sm text-green-700">Stripe publishable key is set.</p>
        ) : (
          <p className="text-sm text-amber-700">Stripe publishable key is not set.</p>
        )}
        <a
          href="https://dashboard.stripe.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-2 text-sm text-indigo-600 hover:underline"
        >
          Open Stripe Dashboard →
        </a>
      </div>
    </div>
  );
}
