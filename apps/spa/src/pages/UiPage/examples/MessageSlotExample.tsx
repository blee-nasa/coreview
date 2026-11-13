import { useState } from "react";
import { OctagonAlert } from "lucide-react";
import { Button } from "@components/Button";
import { MessageSlot } from "@components/MessageSlot";
import { Notice } from "@components/Notice";

const ERROR = "Unable to save changes: the server could not be reached.";

export const MessageSlotExample = () => {
  const [shown, setShown] = useState(false);
  return (
    <div className="item">
      <h3>&lt;MessageSlot /&gt;</h3>
      <div className="column">
        <Button variant="secondary" onClick={() => setShown((current) => !current)}>Toggle message</Button>
        <MessageSlot placeholder={ERROR}>
          {shown && <Notice message={ERROR} icon={OctagonAlert} variant="error" />}
        </MessageSlot>
        <p>This text doesn't move when the message appears.</p>
      </div>
    </div>
  );
};
