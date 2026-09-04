import { useMetadata } from "@contexts";

export function AppBar() {
  const { branchNameShort } = useMetadata();

  return (
    <header className={classes.header}>CoReview · {branchNameShort}</header>
  );
}

const classes = {
  header: [
    "p-5",
    "bg-gray-lightest",
    "font-heading",
    "tracking-wide",
    "text-lg",
    "font-bold",
    "italic",
  ].join(" "),
};
