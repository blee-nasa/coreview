import type { DocumentField } from "./DocumentTable";
import "./DocumentTable.css";
import "./DocumentTableSkeleton.css";

interface DocumentTableSkeletonProps {
  fields?: DocumentField[];
  rows?: number;
}

const DEFAULT_FIELDS: DocumentField[] = ["title", "authors"];

export const DocumentTableSkeleton = ({ fields = DEFAULT_FIELDS, rows = 3 }: DocumentTableSkeletonProps) => (
  <div className="DocumentTable DocumentTableSkeleton" role="status" aria-label="Loading documents" aria-busy="true">
    <table aria-hidden="true">
      <thead>
        <tr>
          {fields.map((field) => (
            <th key={field} className={field}><span className="placeholder" /></th>
          ))}
          </tr>
          </thead>
          <tbody>
          {Array.from({ length: rows }, (_, rowIndex) => (
          <tr key={rowIndex}>
            {fields.map((field) => (
              <td key={field} className={field}><span className="placeholder" /></td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
