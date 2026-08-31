import React from "react";
import { useState } from "react";
import { useClickOutside } from "@hooks";
import { ReactComponent } from "../ReactComponent";

export const Search = ({ className }: { className?: string }) => {
  const [resultsOpen, setResultsOpen] = useState(false);

  const handleFocusSearch = () => setResultsOpen(true);
  const handleBlurSearch = () => setResultsOpen(false);

  const ref = useClickOutside(handleBlurSearch);

  return (
    <ReactComponent>
      <div ref={ref} className={className} style={{ position: "relative" }}>
        {!resultsOpen ? null : (
          <div
            className="form-control"
            style={{ ...SearchStyle.resultsContainer, width: "100%" }}
          >
            <div>Result</div>
          </div>
        )}
        <div style={SearchStyle.container}>
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search..."
            style={SearchStyle.input}
            onFocus={handleFocusSearch}
          />
          <i className="fas fa-search" style={SearchStyle.icon} />
        </div>
      </div>
    </ReactComponent>
  );
};

const SearchStyle = {
  container: {
    position: "relative",
    height: 38,
  },
  input: {
    position: "absolute",
    paddingLeft: 32,
  },
  icon: {
    position: "absolute",
    top: "50%",
    transform: "translate( 50%, -50% )",
    fontSize: 16,
    opacity: 0.7,
  },
  resultsContainer: {
    position: "absolute",
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    marginTop: -16,
    paddingTop: 24,
    top: 38,
  },
};
