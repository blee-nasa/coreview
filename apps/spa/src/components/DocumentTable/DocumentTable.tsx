import "./DocumentTable.css";
import type { DocumentSummary } from "@services";

export const DocumentTable = ({ docs = [] }: { docs?: DocumentSummary[] }) => (
  <table className="DocumentTable">
    <thead>
      <tr>
        <th>Title</th>
        <th>Author</th>
      </tr>
    </thead>
    <tbody>
      {docs.length === 0 ? (
        <tr><td colSpan={2}>No documents found.</td></tr>
      ) : docs.map((document) => (
        <tr key={document.id}>
          <td>{document.title}</td>
          <td>{document.authors.map((author) => author.name).filter(Boolean).join(", ")}</td>
        </tr>
      ))}
    </tbody>
  </table>
);
