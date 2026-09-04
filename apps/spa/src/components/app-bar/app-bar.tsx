import { useNavigate } from "react-router";

import { useMetadata } from "@contexts";

export function AppBar() {
  const { branchNameShort } = useMetadata();

  const navigate = useNavigate();

  const handleClickHome = () => navigate("/");

  return (
    <header className={classes.header}>
      <button className={classes.button} onClick={handleClickHome}>
        CoReview · {branchNameShort}
      </button>
    </header>
  );
}

const classes = {
  header: [
    "p-5",
    "mb-4",
    "bg-gray-lightest",
    "font-heading",
    "tracking-wide",
    "text-lg",
    "font-bold",
    "italic",
  ].join(" "),
  button: ["cursor-pointer"].join(" "),
};
