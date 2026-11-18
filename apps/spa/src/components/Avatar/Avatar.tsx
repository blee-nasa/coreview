import { useState } from "react";
import { UserRound } from "lucide-react";
import { cx } from "@services";
import "./Avatar.css";

interface AvatarProps {
  name: string;
  imageUrl?: string;
  level?: string;
}

const AVATAR_LEVELS: Record<string, string> = {
  administrator: "administrator",
  branchManager: "branchManager",
  groupLeader: "groupLeader",
  user: "user",
};

export const Avatar = ({ name, imageUrl, level }: AvatarProps) => {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const names = name.trim().split(/\s+/).filter(Boolean);
  const initials = (names.length > 1 ? [names[0], names[names.length - 1]] : names)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase();
  const levelClass = level && Object.prototype.hasOwnProperty.call(AVATAR_LEVELS, level) ? AVATAR_LEVELS[level] : "unknown";

  return (
    <div className={cx("Avatar", levelClass)} role="img" aria-label={name || undefined}>
      {imageUrl && imageUrl !== failedImageUrl ? (
        <img
          key={imageUrl}
          src={imageUrl}
          alt=""
          onError={() => setFailedImageUrl(imageUrl)}
        />
      ) : initials ? (
        <span aria-hidden="true">{initials}</span>
      ) : (
        <UserRound size={20} aria-hidden="true" />
      )}
    </div>
  );
};