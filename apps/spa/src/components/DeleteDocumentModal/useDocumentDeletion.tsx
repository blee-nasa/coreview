import { useDialogAction } from "@contexts";
import { deleteDocument } from "@services";
import { DELETE_DOCUMENT_COPY, DeleteDocumentModal } from "./DeleteDocumentModal";

interface DeletionTarget {
  id: number;
  title: string;
}

/** Confirms and deletes a document, calling `onDeleted` with its id once the server succeeds. */
export const useDocumentDeletion = (csrfToken: string | undefined, onDeleted: (id: number) => void) => {
  const { target, busy, error, open, close, run } = useDialogAction<DeletionTarget>(DELETE_DOCUMENT_COPY.ERROR);

  const confirmDelete = () => {
    if (!csrfToken) return;
    run(async ({ id }) => {
      await deleteDocument(id, csrfToken);
      onDeleted(id);
    });
  };

  const deleteModal = target && (
    <DeleteDocumentModal
      title={target.title}
      busy={busy}
      error={error}
      onConfirm={confirmDelete}
      onCancel={close}
    />
  );

  return { requestDelete: open, cancelDelete: close, deletingId: busy ? target?.id ?? null : null, deleteModal };
};
