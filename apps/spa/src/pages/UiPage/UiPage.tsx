import "./UiPage.css";
import {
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
  LinkExample,
  NasaMeatballExample,
  NoticeExample,
  TextFieldExample,
  ToastExample,
  TooltipExample,
} from "./examples";

export const UiPage = () => (
  <div className="UiPage">
    <h1>UI Primitives</h1>
    {/* Keep examples in alphabetical order. */}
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
    <LinkExample />
    <NasaMeatballExample />
    <NoticeExample />
    <TextFieldExample />
    <ToastExample />
    <TooltipExample />
  </div>
);
