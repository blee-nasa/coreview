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
  EmptyStateExample,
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
  ToggleExample,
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
    <EmptyStateExample />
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
    <ToggleExample />
    <TooltipExample />
    <UserCardExample />
  </div>
);
