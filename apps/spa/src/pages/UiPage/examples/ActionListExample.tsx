import { KeyRound, LogOut, Trash2 } from "lucide-react";
import { ActionList, ActionListItem } from "@components/ActionList";
import { Card } from "@components/Card";

export const ActionListExample = () => (
  <div className="item">
    <h3>&lt;ActionList /&gt;</h3>
    <div className="column">
      <Card>
        <ActionList>
          <ActionListItem icon={KeyRound}>Change password</ActionListItem>
          <ActionListItem icon={LogOut} disabled>Log out</ActionListItem>
          <ActionListItem icon={Trash2} variant="destructive">Delete account</ActionListItem>
          <ActionListItem icon={Trash2} variant="destructive" disabled tooltip="Account deletion is temporarily unavailable.">
            Delete account
          </ActionListItem>
        </ActionList>
      </Card>
    </div>
  </div>
);
