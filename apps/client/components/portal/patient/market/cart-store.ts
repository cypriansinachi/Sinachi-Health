'use client';

/**
 * Care Market cart, persisted to sessionStorage so it survives the round trip
 * to Flutterwave and back. Exposed through `useSyncExternalStore`, with an empty
 * server snapshot, so SSR and the first client render always match.
 */

import * as React from 'react';

export type Cart = Record<string, number>;

export interface StoredOrder {
  txRef: string;
  items: { id: string; name: string; quantity: number; price: number }[];
  total: number;
  pharmacistReview: boolean;
}

const CART_KEY = 'sinachi.careMarket.cart';
const ORDER_KEY = 'sinachi.careMarket.lastOrder';
const EMPTY_CART: Cart = {};

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === CART_KEY || event.key === ORDER_KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function emit() {
  listeners.forEach((listener) => listener());
}

/** Parse a sessionStorage key, returning a referentially stable value while the raw string is unchanged. */
function read<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(key);
  } catch {
    return fallback;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  if (raw) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

function write(key: string, value: unknown) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode); the UI still works for this page view.
  }
  emit();
}

export function useCart() {
  const cart = React.useSyncExternalStore(
    subscribe,
    () => read<Cart>(CART_KEY, EMPTY_CART),
    () => EMPTY_CART,
  );

  const setQuantity = React.useCallback((productId: string, quantity: number) => {
    const next = { ...read<Cart>(CART_KEY, EMPTY_CART) };
    if (quantity <= 0) delete next[productId];
    else next[productId] = quantity;
    write(CART_KEY, next);
  }, []);

  return { cart, setQuantity };
}

export function clearCart() {
  write(CART_KEY, null);
}

export function saveOrder(order: StoredOrder) {
  write(ORDER_KEY, order);
}

export function useStoredOrder() {
  return React.useSyncExternalStore(
    subscribe,
    () => read<StoredOrder | null>(ORDER_KEY, null),
    () => null,
  );
}
