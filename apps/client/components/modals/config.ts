import { createSerializer, parseAsString } from 'nuqs';

/**
 * 🎯 Semantic Modal State Configuration
 * ---------------------------------------
 * We avoid generic 'modal' keys in favor of descriptive, domain-aligned
 * parameters. This follows the architecture of enterprise platforms like
 * Azure Boards and Stripe.
 */

export const modalParsers = {
  // e.g., ?appointment=new or ?appointment=67967
  appointment: parseAsString,
  
  // e.g., ?patient=sarah-connor (Context for the appointment)
  patient: parseAsString,

  // e.g., ?profile=me
  profile: parseAsString,

  // e.g., ?view=settings
  view: parseAsString,

  // e.g., ?category=Heart
  category: parseAsString,
};

export const modalSerializer = createSerializer(modalParsers);
