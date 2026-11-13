import { useState } from "react";
import { Moon, Rows3, Rows4, Sun } from "lucide-react";
import { Toggle } from "@components/Toggle";

export const ToggleExample = () => {
  const [plain, setPlain] = useState(false);
  const [compact, setCompact] = useState(true);
  const [dark, setDark] = useState(false);

  return (
    <div className="item">
      <h3>&lt;Toggle /&gt;</h3>
      <div className="row">
        <Toggle checked={plain} onChange={(event) => setPlain(event.target.checked)}>Toggle</Toggle>
        <Toggle
          checked={compact}
          onChange={(event) => setCompact(event.target.checked)}
          offIcon={<Rows3 size={16} />}
          onIcon={<Rows4 size={16} />}
        >
          With icons
        </Toggle>
        <Toggle
          aria-label="Dark theme"
          checked={dark}
          onChange={(event) => setDark(event.target.checked)}
          offIcon={<Sun size={16} />}
          onIcon={<Moon size={16} />}
        />
        <Toggle disabled offIcon={<Rows3 size={16} />} onIcon={<Rows4 size={16} />}>Disabled</Toggle>
      </div>
    </div>
  );
};
