import { CheckoutReturn, type CheckoutOutcome } from '@/components/portal/patient/market/CheckoutReturn';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Map Flutterwave's `status` redirect parameter to a page state. */
function outcomeFromStatus(status: string | undefined): CheckoutOutcome {
  if (status === 'successful' || status === 'completed') return 'success';
  if (status === 'cancelled') return 'cancelled';
  if (status === 'failed' || status === 'error') return 'failed';
  return 'pending';
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Flutterwave redirects here with `?tx_ref=…&status=successful|cancelled|failed`. */
export default async function MarketplaceCheckoutPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return (
    <CheckoutReturn
      outcome={outcomeFromStatus(first(params.status))}
      txRef={first(params.tx_ref)}
      practice={first(params.mode) === 'practice'}
    />
  );
}
