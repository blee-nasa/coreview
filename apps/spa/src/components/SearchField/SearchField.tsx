import { Search, X } from "lucide-react";
import { Button, Input, SearchField as AriaSearchField, Tooltip, TooltipTrigger } from "react-aria-components";
import { cx } from "@services";
import "./SearchField.css";

interface SearchFieldProps {
  label: string;
  placeholder?: string;
  clearLabel: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  loading?: boolean;
}

export const SearchField = ({ label, placeholder, clearLabel, value, onChange, disabled, loading = false }: SearchFieldProps) => (
  <AriaSearchField
    className={cx("SearchField", loading && "loading")}
    aria-label={label}
    aria-busy={loading || undefined}
    value={value}
    onChange={onChange}
    isDisabled={disabled || loading}
  >
    <Search className="searchIcon" size={18} aria-hidden="true" />
    <Input placeholder={placeholder} />
    <TooltipTrigger>
      <Button className="clear" aria-label={clearLabel}>
        <X size={16} aria-hidden="true" />
      </Button>
      <Tooltip className="SearchFieldTooltip">{clearLabel}</Tooltip>
    </TooltipTrigger>
  </AriaSearchField>
);