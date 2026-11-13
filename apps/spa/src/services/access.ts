import { matchPath } from "react-router";
import type { User } from "./session";

type Level = NonNullable<User["level"]>;
type PageAccess = "public" | "signedIn" | readonly Level[];

const MANAGERS: readonly Level[] = ["administrator", "branchManager", "groupLeader"];
const ADMINISTRATORS: readonly Level[] = ["administrator"];

// Pages missing from this list are never accessible.
const PAGE_ACCESS: Record<string, PageAccess> = {
  "/": "public",
  "/forgot-password": "public",
  "/sign-up": "public",
  "/changelog": "public",
  "/active": "signedIn",
  "/profile": "signedIn",
  "/settings": "signedIn",
  "/new": "signedIn",
  "/archive": "signedIn",
  "/documents/:id": "signedIn",
  "/documents/:id/edit": "signedIn",
  "/request": "signedIn",
  "/invite": MANAGERS,
  "/assign": MANAGERS,
  "/users": ADMINISTRATORS,
  "/subjects": ADMINISTRATORS,
  "/groups": ADMINISTRATORS,
  "/app-settings": ADMINISTRATORS,
  "/ui": ADMINISTRATORS,
};

export const getPageAccess = (path: string): PageAccess | undefined => {
  const normalized = path.length > 1 ? path.replace(/\/+$/, "") : path;
  if (Object.prototype.hasOwnProperty.call(PAGE_ACCESS, normalized)) return PAGE_ACCESS[normalized];
  const pattern = Object.keys(PAGE_ACCESS).find((key) => key.includes(":") && matchPath(key, normalized));
  return pattern ? PAGE_ACCESS[pattern] : undefined;
};

export const canAccess = (path: string, user: User | null | undefined): boolean => {
  const access = getPageAccess(path);
  if (access === undefined) return false;
  if (access === "public") return true;
  if (!user) return false;
  if (access === "signedIn") return true;
  return user.level !== undefined && access.includes(user.level);
};
