import { useEffect, useState } from "react";
import { useCache } from "@contexts";
import {
  documentCacheKey,
  getAuthors,
  getDocument,
  getNewDocumentOptions,
  HttpError,
  isUnauthorized,
  type Author,
  type DocumentDetail,
  type NewDocumentOptions,
} from "@services";

const AUTHORS_CACHE_KEY = "authors";
const OPTIONS_CACHE_KEY = "newDocumentOptions";

/**
 * Loads and caches the document form's choices and users, plus the document being edited when `documentId` is set.
 * Pass `attempt` and `reportLoadFailure` from the page's `useLoadFailure`; all failures share one retry toast.
 */
export const useDocumentFormData = (
  attempt: number,
  reportLoadFailure: (error: unknown) => (() => void) | undefined,
  documentId?: number,
) => {
  const cache = useCache();
  const detailKey = documentId === undefined ? null : documentCacheKey(documentId);
  const [users, setUsers] = useState(() => cache.get<Author[]>(AUTHORS_CACHE_KEY) ?? null);
  const [options, setOptions] = useState(() => cache.get<NewDocumentOptions>(OPTIONS_CACHE_KEY) ?? null);
  const [detail, setDetail] = useState(() => detailKey ? cache.get<DocumentDetail>(detailKey) ?? null : null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let dismissErrorToast: (() => void) | undefined;
    Promise.allSettled([
      getAuthors(signal).then((result) => {
        if (!signal.aborted) setUsers(result);
      }),
      getNewDocumentOptions(signal).then((result) => {
        if (!signal.aborted) setOptions(result);
      }),
      ...(documentId === undefined ? [] : [
        getDocument(documentId, signal).then((result) => {
          if (!signal.aborted) setDetail(result);
        }).catch((error) => {
          if (!(error instanceof HttpError && error.status === 404)) throw error;
          if (!signal.aborted) setNotFound(true);
        }),
      ]),
    ]).then((results) => {
      if (signal.aborted) return;
      const failures = results.flatMap((result) => result.status === "rejected" ? [result.reason] : []);
      if (failures.length) dismissErrorToast = reportLoadFailure(failures.find(isUnauthorized) ?? failures[0]);
    });
    return () => {
      controller.abort();
      dismissErrorToast?.();
    };
  }, [attempt, reportLoadFailure, documentId]);

  useEffect(() => {
    if (users) cache.set(AUTHORS_CACHE_KEY, users);
  }, [cache, users]);

  useEffect(() => {
    if (options) cache.set(OPTIONS_CACHE_KEY, options);
  }, [cache, options]);

  useEffect(() => {
    if (detail && detailKey) cache.set(detailKey, detail);
  }, [cache, detail, detailKey]);

  return { users, options, detail, notFound };
};
