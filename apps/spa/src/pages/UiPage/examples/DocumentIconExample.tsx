import { DocumentIcon } from "@components/DocumentIcon";

export const DocumentIconExample = () => (
  <div className="item">
    <h3>&lt;DocumentIcon /&gt;</h3>
    <div className="row">
      <span title="Default document"><DocumentIcon aria-label="Default document" /></span>
      <span title="Journal Article"><DocumentIcon type="Journal_article" aria-label="Journal Article" /></span>
      <span title="Conference Presentation"><DocumentIcon type="Conf_presentation" aria-label="Conference Presentation" /></span>
      <span title="Video"><DocumentIcon type="Video" aria-label="Video" /></span>
      <span title="Book"><DocumentIcon type="Book" aria-label="Book" /></span>
      <span title="Website"><DocumentIcon type="Website" aria-label="Website" /></span>
    </div>
  </div>
);
