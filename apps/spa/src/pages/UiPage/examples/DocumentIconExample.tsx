import { DocumentIcon } from "@components/DocumentIcon";

export const DocumentIconExample = () => (
  <div className="item">
    <h3>&lt;DocumentIcon /&gt;</h3>
    <div className="row">
      <DocumentIcon aria-label="Default document" />
      <DocumentIcon type="Journal_article" aria-label="Journal Article" />
      <DocumentIcon type="Conf_presentation" aria-label="Conference Presentation" />
      <DocumentIcon type="Video" aria-label="Video" />
      <DocumentIcon type="Book" aria-label="Book" />
      <DocumentIcon type="Website" aria-label="Website" />
    </div>
  </div>
);
