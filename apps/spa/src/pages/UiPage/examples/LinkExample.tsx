import { Link } from "@components/Link";

export const LinkExample = () => (
  <div className="item">
    <h3>&lt;Link /&gt;</h3>
    <div className="row">
      <Link to="/ui">Sample Link</Link>
      <Link to="/ui" variant="primary">Primary Button Link</Link>
      <Link to="/ui" variant="secondary">Secondary Button Link</Link>
    </div>
  </div>
);
