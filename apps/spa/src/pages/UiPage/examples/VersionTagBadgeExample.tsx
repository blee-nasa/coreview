import { VERSION_TAG_BADGES, VersionTagBadge } from "@components/VersionTagBadge";

const TAGS = Object.keys(VERSION_TAG_BADGES);

export const VersionTagBadgeExample = () => (
  <div className="item">
    <h3>&lt;VersionTagBadge /&gt;</h3>
    <div className="row">
      {TAGS.map((tag) => <VersionTagBadge key={tag} tag={tag} />)}
    </div>
    <div className="row">
      {TAGS.map((tag) => <VersionTagBadge key={tag} tag={tag} compact />)}
    </div>
  </div>
);
