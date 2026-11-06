import { Avatar } from "@components/Avatar";
import USER_CARD_COPY from "./UserCard.json";
import "./UserCard.css";

interface UserCardProps {
  name?: string;
  imageUrl?: string;
  level?: string;
  loading?: boolean;
}

export const UserCard = ({ name, imageUrl, level, loading = false }: UserCardProps) => (
  <div className="UserCard" aria-busy={loading}>
    <span className={`name${name ? "" : " logged-out"}`}>{loading ? USER_CARD_COPY.LOADING : name || USER_CARD_COPY.LOGGED_OUT}</span>
    <div aria-hidden="true">
      <Avatar
        name={loading ? "" : name ?? ""}
        imageUrl={!loading && name ? imageUrl : undefined}
        level={!loading && name ? level : undefined}
      />
    </div>
  </div>
);