import { ConfirmDialog } from "@components/ConfirmDialog";
import { DataTable, type DataTableColumn } from "@components/DataTable";
import COPY_CONFIG from "./AssignmentsPage.json";

const COPY = COPY_CONFIG.MINIMUMS_DIALOG;

type MinimumRow = (typeof COPY.ROWS)[number];

export const committeeMinimum = (category: string | null) =>
  COPY.ROWS.find(({ CATEGORIES }) => category && CATEGORIES.includes(category))?.MINIMUM ?? 0;

interface CommitteeMinimumsDialogProps {
  category: string | null;
  onClose: () => void;
}

export const CommitteeMinimumsDialog = ({ category, onClose }: CommitteeMinimumsDialogProps) => {
  const emphasized = (row: MinimumRow, text: string | number) =>
    category && row.CATEGORIES.includes(category) ? <strong>{text}</strong> : text;
  const columns: DataTableColumn<MinimumRow>[] = [
    { key: "type", header: COPY.TYPE, render: (row) => emphasized(row, row.TYPE), wrap: true },
    {
      key: "minimum",
      header: COPY.MINIMUM,
      render: (row) => emphasized(row, `${row.MINIMUM}${"EXCEPTION" in row && row.EXCEPTION ? COPY.EXCEPTION_MARK : ""}`),
    },
  ];

  return (
    <ConfirmDialog
      className="CommitteeMinimumsDialog"
      title={COPY.TITLE}
      wide
      role="dialog"
      showCancel={false}
      confirmVariant="primary"
      confirmLabel={COPY.CLOSE}
      onConfirm={onClose}
      onCancel={onClose}
    >
      <p>{COPY.DESCRIPTION}</p>
      <DataTable label={COPY.TITLE} columns={columns} rows={COPY.ROWS} rowKey={({ TYPE }) => TYPE} />
      <p>{COPY.EXCEPTION_NOTE}</p>
    </ConfirmDialog>
  );
};
