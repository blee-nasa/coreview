import { useCallback, useState } from "react";
import type { DeletableDocument } from "@components/DocumentTable";
import { deleteDocument } from "@services";
import { DELETE_DOCUMENT_COPY, DeleteDocumentModal } from "./DeleteDocumentModal";

/** Confirms and deletes a document, calling `onDeleted` with its id once the server succeeds. */
export const useDocumentDeletion = (csrfToken: string | undefined, onDeleted: (id: number) => void) => {
  const [documentToDelete, setDocumentToDelete] = useState<DeletableDocument | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestDelete = (document: DeletableDocument) => {
    setError(null);
    setDocumentToDelete(document);
  };

  const cancelDelete = useCallback(() => setDocumentToDelete(null), []);

  const confirmDelete = async () => {
    if (!documentToDelete || !csrfToken || deletingId !== null) return;
    const { id } = documentToDelete;
    setDeletingId(id);
    setError(null);
    try {
      await deleteDocument(id, csrfToken);
      onDeleted(id);
      setDocumentToDelete(null);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : DELETE_DOCUMENT_COPY.ERROR);
    } finally {
      setDeletingId(null);
    }
  };

  const deleteModal = documentToDelete && (
    <DeleteDocumentModal
      title={documentToDelete.title}
      busy={deletingId !== null}
      error={error}
      onConfirm={confirmDelete}
      onCancel={cancelDelete}
    />
  );

  return { requestDelete, cancelDelete, deletingId, deleteModal };
};
