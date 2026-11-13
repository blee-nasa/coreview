import { useEffect, useRef, useState } from "react";
import { ValidationToast } from "@components/ValidationToast";
import { useToasts } from "@contexts";
import type { DraftChange, DraftField, NewDocumentDraft } from "./draft";
import type { DraftErrors } from "./validation";

const RELATED_ERRORS: Partial<Record<DraftField, (keyof DraftErrors)[]>> = {
  category: ["category", "otherDocType"],
  subjectId: ["subjectId", "otherSubject"],
};

/**
 * Holds a document draft and its validation errors. Editing a field clears its errors; `report` lists errors
 * in a toast and focuses the first invalid field inside `formRef`.
 */
export const useDocumentDraft = (initial: () => NewDocumentDraft, validationIntro: string, onEdit?: () => void) => {
  const { addToast } = useToasts();
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [focusRequest, setFocusRequest] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const dismissToastRef = useRef<(() => void) | undefined>(undefined);

  useEffect(() => () => dismissToastRef.current?.(), []);

  useEffect(() => {
    if (focusRequest) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [focusRequest]);

  // Once every flagged field has been edited, the toast's list is stale.
  useEffect(() => {
    if (!Object.keys(errors).length) dismissToastRef.current?.();
  }, [errors]);

  const change: DraftChange = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
    onEdit?.();
    setErrors((current) => {
      const next = { ...current };
      for (const key of RELATED_ERRORS[field] ?? [field]) delete next[key as keyof DraftErrors];
      return next;
    });
  };

  /** Shows `found` errors; returns true when there are none. */
  const report = (found: DraftErrors) => {
    setErrors(found);
    dismissToastRef.current?.();
    if (!Object.keys(found).length) return true;
    dismissToastRef.current = addToast("error", <ValidationToast intro={validationIntro} messages={Object.values(found)} />);
    setFocusRequest((current) => current + 1);
    return false;
  };

  const reset = (next: NewDocumentDraft) => {
    setDraft(next);
    setErrors({});
  };

  return { draft, setDraft, errors, change, report, reset, formRef };
};
