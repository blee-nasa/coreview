import { Button } from "@components/button";
import { Checkbox } from "@components/checkbox";
import { Link } from "@components/link";
import { NasaMeatball } from "@components/nasa-meatball";
import { useToasts } from "@contexts";

export function Ui() {
  const { addToast } = useToasts();

  return (
    <div className={classes.container}>
      <h1 className={classes.h1}>UI Primitives</h1>
      <div className={classes.item}>
        <h3 className={classes.h3}>&lt;Button /&gt;</h3>
        <div className={classes.row}>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="destructive">Destructive</Button>
          <Button disabled>Disabled</Button>
        </div>
      </div>
      <div className={classes.item}>
        <h3 className={classes.h3}>&lt;Link /&gt;</h3>
        <Link to="/ui">Sample Link</Link>
      </div>
      <div className={classes.item}>
        <h3 className={classes.h3}>&lt;Checkbox /&gt;</h3>
        <div className={classes.row}>
          <Checkbox>Checkbox</Checkbox>
          <Checkbox disabled>Disabled</Checkbox>
        </div>
      </div>
      <div className={classes.item}>
        <h3 className={classes.h3}>&lt;NasaMeatball /&gt;</h3>
        <NasaMeatball />
      </div>
      <div className={classes.item}>
        <h3 className={classes.h3}>&lt;Toast /&gt;</h3>
        <div className={classes.row}>
          <Button onClick={() => addToast("info", "Info toast")}>
            Info Toast
          </Button>
          <Button onClick={() => addToast("success", "Success toast")}>
            Success Toast
          </Button>
          <Button onClick={() => addToast("warning", "Warning toast")}>
            Warning Toast
          </Button>
          <Button onClick={() => addToast("error", "Error toast")}>
            Error Toast
          </Button>
        </div>
      </div>
    </div>
  );
}

const classes = {
  container: ["flex", "flex-col", "gap-4", "items-center", "w-full"].join(" "),
  item: [
    "flex",
    "gap-2",
    "flex-col",
    "items-center",
    "border",
    "border-gray-300",
    "p-4",
    "rounded",
    "w-full",
  ].join(" "),
  row: ["flex", "flex-row", "gap-2"].join(" "),
  h3: ["text-lg", "font-bold", "mb-2"].join(" "),
  h1: ["text-2xl", "font-bold"].join(" "),
};
