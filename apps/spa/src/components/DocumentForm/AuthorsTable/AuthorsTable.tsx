import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { EditableCell } from "@components/EditableCell";
import { IconButton } from "@components/IconButton";
import { Select } from "@components/Select";
import { authorFromChoice, cx, type Author, type AuthorChoice } from "@services";
import DOCUMENT_FORM_CONFIG from "../DocumentForm.json";
import "./AuthorsTable.css";

const COPY = DOCUMENT_FORM_CONFIG.AUTHORS;
const BLANK_AUTHOR_VALUE = "blank";
const AUTHOR_FIELDS = [
  { field: "name", label: COPY.COLUMNS.NAME },
  { field: "affiliation", label: COPY.COLUMNS.AFFILIATION },
  { field: "phone", label: COPY.COLUMNS.PHONE },
  { field: "email", label: COPY.COLUMNS.EMAIL },
] as const;

type AuthorField = (typeof AUTHOR_FIELDS)[number]["field"];
const choiceValue = ({ id, source = "user" }: AuthorChoice) => `${source}:${id}`;

interface AuthorsTableProps {
  authors: Author[];
  choices: AuthorChoice[] | null;
  disabled?: boolean;
  isValid?: boolean;
  onChange: (authors: Author[]) => void;
}

export const AuthorsTable = ({ authors, choices, disabled, isValid, onChange }: AuthorsTableProps) => {
  const loading = choices === null;
  const available = (choices ?? []).filter(({ id, source }) => !authors.some((author) =>
    source === "historical" ? author.historicalId === id : author.id === id,
  ));
  const nextDraftId = () => Math.min(0, ...authors.map(({ id }) => id)) - 1;

  const update = (id: number, field: AuthorField, value: string) =>
    onChange(authors.map((author) => author.id === id ? { ...author, [field]: value } : author));

  const move = (index: number, offset: number) => {
    const reordered = [...authors];
    const [author] = reordered.splice(index, 1);
    reordered.splice(index + offset, 0, author);
    onChange(reordered);
  };

  const add = (value: string, query: string) => {
    if (value === BLANK_AUTHOR_VALUE) {
      onChange([...authors, { id: nextDraftId(), name: query, affiliation: "", phone: "", email: "" }]);
      return;
    }
    const choice = available.find((option) => choiceValue(option) === value);
    if (!choice) return;
    const author = authorFromChoice(choice);
    onChange([...authors, choice.source === "historical"
      ? { ...author, id: nextDraftId(), historicalId: choice.id }
      : author]);
  };

  return (
    <div className={cx("AuthorsTable", isValid === false && "invalid")}>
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
                      ...available.map((choice) => ({
                        value: choiceValue(choice),
                        label: choice.name,
                        note: choice.source === "historical" ? COPY.HISTORICAL_AUTHOR : !choice.active ? COPY.INACTIVE : undefined,
                        searchTerms: (choice.active
                          ? [choice.email, choice.affiliation, choice.org]
                          : [choice.email]).filter((term): term is string => !!term),
                        exactMatchOnly: !choice.active,
                      })),
                      {
                        value: BLANK_AUTHOR_VALUE,
                        label: COPY.BLANK_AUTHOR,
                        pinned: true,
                        queryLabel: (query) => {
                          const [before, after] = COPY.NAMED_AUTHOR.split("{name}");
                          return <>{before}<strong>{query}</strong>{after}</>;
                        },
                      },
                    ]}
                    searchable
                    searchLabel={COPY.SEARCH}
                    noResultsMessage={COPY.NO_MATCHES}
                    loading={loading}
                    disabled={disabled}
                    isValid={isValid === false && authors.length === 0 ? false : undefined}
                    onChange={add}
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
