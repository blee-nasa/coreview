import { TextArea } from "@components/TextArea";

export const TextAreaExample = () => (
  <div className="item">
    <h3>&lt;TextArea /&gt;</h3>
    <div className="column">
      <TextArea label="Notes" />
      <TextArea label="Invalid" isValid={false} rows={2} />
      <TextArea label="Disabled" value="Read only while submitting" rows={2} disabled />
      <TextArea label="Loading" value="" rows={2} loading />
    </div>
  </div>
);
