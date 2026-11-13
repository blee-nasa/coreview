import "./ChangelogPage.css";
import Markdown from "react-markdown";
import CHANGELOG from "@repoRoot/CHANGELOG.md?raw";
import { Card } from "@components/Card";

export const ChangelogPage = () => (
  <div className="ChangelogPage">
    <Card className="log">
      <div className="scroll" tabIndex={0} role="region" aria-label="Change log">
        <Markdown
          components={{
            a: ({ children, href }) => (
              <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
            ),
          }}
        >
          {CHANGELOG}
        </Markdown>
      </div>
    </Card>
  </div>
);