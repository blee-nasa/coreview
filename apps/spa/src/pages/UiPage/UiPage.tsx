import "./UiPage.css";
import {
  AvatarExample,
  BadgeExample,
  ButtonExample,
  CardExample,
  CheckboxExample,
  ConfirmDialogExample,
  DocumentIconExample,
  DocumentRoleBadgeExample,
  DocumentStatusBadgeExample,
  DocumentTableExample,
  DocumentTableSkeletonExample,
  DocumentTypeBadgeExample,
  EditableCellExample,
  FieldsetExample,
  FileDropExample,
  IconButtonExample,
  LinkExample,
  NasaMeatballExample,
  NoticeExample,
  SelectExample,
  TextAreaExample,
  TextFieldExample,
  ToastExample,
  TooltipExample,
  UserCardExample,
} from "./examples";

export const UiPage = () => (
  <div className="UiPage">
    <h1>UI Primitives</h1>
    {/* Keep examples in alphabetical order. */}
    <AvatarExample />
    <BadgeExample />
    <ButtonExample />
    <CardExample />
    <CheckboxExample />
    <ConfirmDialogExample />
    <DocumentIconExample />
    <DocumentRoleBadgeExample />
    <DocumentStatusBadgeExample />
    <DocumentTableExample />
    <DocumentTableSkeletonExample />
    <DocumentTypeBadgeExample />
    <EditableCellExample />
    <FieldsetExample />
    <FileDropExample />
    <IconButtonExample />
    <LinkExample />
    <NasaMeatballExample />
    <NoticeExample />
    <SelectExample />
    <TextAreaExample />
    <TextFieldExample />
    <ToastExample />
    <TooltipExample />
    <UserCardExample />
  </div>
);
