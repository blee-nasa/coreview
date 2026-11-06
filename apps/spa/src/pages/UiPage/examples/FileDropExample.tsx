import { useState } from "react";
import { FileDrop } from "@components/FileDrop";

export const FileDropExample = () => {
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className="item">
      <h3>&lt;FileDrop /&gt;</h3>
      <div className="column">
        <FileDrop label="File" prompt="Drag and drop a file here, or click to browse" clearLabel="Remove file" file={file} onChange={setFile} />
        <FileDrop label="Invalid" prompt="A file is required" clearLabel="Remove file" file={null} isValid={false} onChange={() => { }} />
        <FileDrop label="Disabled" prompt="Unavailable while submitting" clearLabel="Remove file" file={null} disabled onChange={() => { }} />
      </div>
    </div>
  );
};
