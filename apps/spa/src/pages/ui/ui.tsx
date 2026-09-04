import { Button } from "@components/button";
import { Checkbox } from "@components/checkbox";
import { Link } from "@components/link";
import { NasaMeatball } from "@components/nasa-meatball";

export function Ui() {
  return (
    <main className={classes.main}>
      <h1>UI Primitives</h1>
      <div className={classes.item}>
        <h3>&lt;Button /&gt;</h3>
        <div className={classes.row}>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="destructive">Destructive</Button>
          <Button disabled>Disabled</Button>
        </div>
      </div>
      <div className={classes.item}>
        <h3>&lt;Link /&gt;</h3>
        <Link to="/ui">Sample Link</Link>
      </div>
      <div className={classes.item}>
        <h3>&lt;Checkbox /&gt;</h3>
        <div className={classes.row}>
          <Checkbox>Checkbox</Checkbox>
          <Checkbox disabled>Disabled</Checkbox>
        </div>
      </div>
      <div className={classes.item}>
        <h3>&lt;NasaMeatball /&gt;</h3>
        <NasaMeatball />
      </div>
    </main>
  );
}

const classes = {
  main: ["flex", "flex-col", "gap-4", "items-center"].join(" "),
  item: ["flex", "gap-2", "flex-col", "items-center"].join(" "),
  row: ["flex", "flex-row", "gap-2"].join(" "),
};
