import { createSerializer, parseAsString } from 'nuqs';

/**
 * 🎯 Admin Semantic Modal Definitions
 * Grouped by Feature for better maintainability (Azure DevOps pattern).
 */
export const adminModalParsers = {
  // Key: 'user' (e.g., ?user=self or ?user=123)
  user: parseAsString,
  
  // Key: 'item' (e.g., ?item=67967) - consistent with Azure workitem key
  item: parseAsString,
  
  // Key: 'view' (e.g., ?view=settings)
  view: parseAsString,
};

export const adminModalSerializer = createSerializer(adminModalParsers);

/** 🎯 Legacy/Stack-based Types for Zustand */
export type AdminModalType = 
  | 'USER_SETTINGS' 
  | 'EDIT_USER' 
  | 'CONFIRM_ACTION' 
  | 'ERROR_MESSAGE' 
  | 'SYSTEM_LOGS';
