import { useState } from 'react';

/**
 * Controlled form state with a committed snapshot, so a section can show
 * "Save" only when dirty and a "Saved" confirmation after committing.
 */
export function useDraft<T>(initial: T) {
  const [committed, setCommitted] = useState(initial);
  const [draft, setDraftState] = useState(initial);
  const [saved, setSaved] = useState(false);

  const setDraft = (update: (current: T) => T) => {
    setDraftState(update);
    setSaved(false);
  };
  const save = () => {
    setCommitted(draft);
    setSaved(true);
  };
  const dirty = JSON.stringify(draft) !== JSON.stringify(committed);

  return { draft, setDraft, save, dirty, saved };
}
