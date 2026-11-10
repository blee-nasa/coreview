import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { EditableCell } from "@components/EditableCell";
import { IconButton } from "@components/IconButton";
import { Select } from "@components/Select";
import type { Author } from "@services";
import NEW_DOCUMENT_CONFIG from "../NewDocumentPage.json";
import "./AuthorsTable.css";

const COPY = NEW_DOCUMENT_CONFIG.AUTHORS;
const BLANK_AUTHOR_VALUE = "blank";
const AUTHOR_FIELDS = [
  { field: "name", label: COPY.COLUMNS.NAME },
  { field: "affiliation", label: COPY.COLUMNS.AFFILIATION },
  { field: "phone", label: COPY.COLUMNS.PHONE },
  { field: "email", label: COPY.COLUMNS.EMAIL },
] as const;

type AuthorField = (typeof AUTHOR_FIELDS)[number]["field"];

interface AuthorsTableProps {
  authors: Author[];
  /** Users who can be added; null while they load. */
  users: Author[] | null;
  disabled?: boolean;
  /** false highlights the table and any author missing a name. */
  isValid?: boolean;
  onChange: (authors: Author[]) => void;
}

export const AuthorsTable = ({ authors, users, disabled, isValid, onChange }: AuthorsTableProps) => {
  const loading = users === null;
  const available = (users ?? []).filter(({ id }) => !authors.some((author) => author.id === id));

  const update = (id: number, field: AuthorField, value: string) =>
    onChange(authors.map((author) => author.id === id ? { ...author, [field]: value } : author));

  const move = (index: number, offset: number) => {
    const reordered = [...authors];
    const [author] = reordered.splice(index, 1);
    reordered.splice(index + offset, 0, author);
    onChange(reordered);
  };

  const add = (value: string) => {
    if (value === BLANK_AUTHOR_VALUE) {
      const id = Math.min(0, ...authors.map((author) => author.id)) - 1;
      onChange([...authors, { id, name: "", affiliation: "", phone: "", email: "" }]);
      return;
    }
    const user = available.find(({ id }) => String(id) === value);
    if (user) onChange([...authors, { ...user, affiliation: user.affiliation ?? "", phone: user.phone ?? "" }]);
  };

  return (
    <div className={["AuthorsTable", isValid === false && "invalid"].filter(Boolean).join(" ")}>
      <div className="frame">
        <table>
          <caption>{COPY.LABEL}</caption>
          <thead>
            <tr>
              {AUTHOR_FIELDS.map(({ field, label }) => <th key={field} className={field}>{label}</th>)}
              <th className="rowActions"><span className="visuallyHidden">{COPY.COLUMNS.ACTIONS}</span></th>
            </tr>
          </thead>
          <tbody>
            {authors.length === 0 && loading && (
              <tr aria-busy="true">
                {AUTHOR_FIELDS.map(({ field, label }) => (
                  <EditableCell key={field} label={label} value="" loading onSave={() => { }} />
                ))}
                <td />
              </tr>
            )}
            {authors.length === 0 && !loading && (
              <tr>
                <td className="emptyMessage" colSpan={AUTHOR_FIELDS.length + 1}>{COPY.EMPTY}</td>
              </tr>
            )}
            {authors.map((author, index) => (
              <tr key={author.id}>
                {AUTHOR_FIELDS.map(({ field, label }) => (
                  <EditableCell
                    key={field}
                    className={field}
                    label={`${label}, author ${index + 1}`}
                    value={author[field] ?? ""}
                    placeholder={field === "name" ? COPY.NAME_PLACEHOLDER : ""}
                    disabled={disabled}
                    isValid={field === "name" && isValid === false && !author.name.trim() ? false : undefined}
                    onSave={(value) => update(author.id, field, value)}
                  />
                ))}
                <td className="rowActions">
                  <IconButton icon={ArrowUp} label={COPY.MOVE_UP} disabled={disabled || index === 0} onClick={() => move(index, -1)} />
                  <IconButton icon={ArrowDown} label={COPY.MOVE_DOWN} disabled={disabled || index === authors.length - 1} onClick={() => move(index, 1)} />
                  <IconButton icon={Trash2} label={COPY.REMOVE} variant="destructive" disabled={disabled} onClick={() => onChange(authors.filter(({ id }) => id !== author.id))} />
                </td>
              </tr>
            ))}
            <tr className="addRow">
              <td colSpan={AUTHOR_FIELDS.length + 1}>
                <div className="addControl">
                  <Plus size={16} aria-hidden="true" />
                  <Select
                    className="add"
                    label={COPY.ADD_LABEL}
                    value=""
                    placeholder={COPY.ADD_ANOTHER}
                    options={[
                      ...available.map(({ id, name }) => ({ value: String(id), label: name })),
                      { value: BLANK_AUTHOR_VALUE, label: COPY.BLANK_AUTHOR },
                    ]}
                    loading={loading}
                    disabled={disabled}
                    isValid={isValid === false && authors.length === 0 ? false : undefined}
                    onChange={(event) => add(event.target.value)}
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
