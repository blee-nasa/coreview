import { useState } from "react";
import { EditableCell } from "@components/EditableCell";

export const EditableCellExample = () => {
  const [name, setName] = useState("Ada Lovelace");
  const [email, setEmail] = useState("");

  return (
    <div className="item">
      <h3>&lt;EditableCell /&gt;</h3>
      <table className="exampleTable">
        <tbody>
          <tr>
            <EditableCell label="Name" value={name} onSave={setName} />
            <EditableCell label="Email" value={email} placeholder="Click to edit" onSave={setEmail} />
          </tr>
          <tr>
            <EditableCell label="Invalid" value="" placeholder="Missing name" isValid={false} onSave={() => { }} />
            <EditableCell label="Disabled" value="Read only" disabled onSave={() => { }} />
          </tr>
          <tr>
            <EditableCell label="Loading" value="" loading onSave={() => { }} />
            <EditableCell label="Loading" value="" loading onSave={() => { }} />
          </tr>
        </tbody>
      </table>
    </div>
  );
};
