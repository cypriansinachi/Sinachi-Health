import { NextResponse, type NextRequest } from 'next/server';
import { marketplaceProducts } from '@/lib/marketplace/data';

type CheckoutItem = {
  productId: string;
  quantity?: number;
};

type CheckoutRequest = {
  locale?: string;
  items?: CheckoutItem[];
  customer?: {
    name?: string;
    email?: string;
    phone_number?: string;
  };
};

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as CheckoutRequest | null;
  const items = Array.isArray(body?.items) ? body.items : [];
  const selected = items
    .map((item) => {
      const product = marketplaceProducts.find((candidate) => candidate.id === item.productId);
      const quantity = Math.max(1, Math.min(Number(item.quantity || 1), 10));
      return product ? { product, quantity } : null;
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  if (!selected.length) {
    return NextResponse.json({ message: 'No valid Care Market products selected' }, { status: 400 });
  }

  const origin = request.nextUrl.origin;
  const locale = body?.locale || 'en';
  const txRef = `sinachi-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const amount = selected.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const redirectUrl = `${origin}/${locale}/portal/patient/marketplace/checkout?tx_ref=${txRef}`;
  const customer = {
    name: body?.customer?.name || 'Sinachi Patient',
    email: body?.customer?.email || 'patient@sinachi.test',
    phone_number: body?.customer?.phone_number,
  };

  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json({
      checkoutUrl: `${redirectUrl}&status=successful&mode=practice`,
      txRef,
      provider: 'flutterwave-practice',
      amount,
      currency: 'NGN',
    });
  }

  const response = await fetch('https://api.flutterwave.com/v3/payments', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${secretKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      tx_ref: txRef,
      amount,
      currency: 'NGN',
      redirect_url: redirectUrl,
      payment_options: 'card,banktransfer,ussd',
      customer,
      customizations: {
        title: 'Sinachi Care Market',
        description: selected.map((item) => `${item.quantity}x ${item.product.name}`).join(', '),
      },
      meta: {
        source: 'sinachi-care-market',
        products: selected.map((item) => ({
          id: item.product.id,
          name: item.product.name,
          quantity: item.quantity,
          requiresPrescription: item.product.requiresPrescription,
        })),
      },
    }),
  });

  const payload = (await response.json().catch(() => null)) as {
    status?: string;
    message?: string;
    data?: { link?: string };
  } | null;

  if (!response.ok || !payload?.data?.link) {
    return NextResponse.json(
      {
        message: payload?.message || 'Flutterwave checkout could not be created',
      },
      { status: response.ok ? 502 : response.status },
    );
  }

  return NextResponse.json({
    checkoutUrl: payload.data.link,
    txRef,
    provider: 'flutterwave',
    amount,
    currency: 'NGN',
  });
}
