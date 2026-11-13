import pkg from "@packageJson";

declare const __BUILD_DATE__: string;

const ENV_DEFAULTS = {
  relativeUrl: "",
  branchName: "No Branch Name Provided",
  branchNameShort: "NO_BRANCH",
  images: {} as Record<string, string>,
};

export const getEnv = () =>
  JSON.parse(document.body?.dataset?.app || JSON.stringify(ENV_DEFAULTS));
export const getAppName = (): string => pkg.displayName || pkg.name;
// The classic Rails UI stays on the 1.2.x line; package.json tracks the SPA's version.
export const getVersion = (): string => "1.2.20";

export const getBuildDate = (): string =>
  new Date(__BUILD_DATE__).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const ROUTES = {
  ROOT: {
    PATH: "/",
  },
  ASSIGNMENTS: {
    PATH: "/assignments",
  },
  CHANGELOG: {
    PATH: "/changelog",
  },
};

export const IMAGES = {
  FALLBACK: "fallback.svg",
  NASA_LOGO: "nasa-logo.svg",
};

export const getImage = (image: string) => {
  const env = getEnv();
  return env.images?.[image] ?? `${env.relativeUrl}/assets/${image}`;
};

export const setTitle = ({ title = "" }) =>
  (document.title = title.length ? title : getAppName());

export const navigateTo = (path: string | { PATH: string }) => {
  const resolved = typeof path === "string" ? path : path.PATH;
  window.location.assign(
    `${getEnv().relativeUrl}${resolved.startsWith("/") ? "" : "/"}${resolved}`,
  );
};

export const fetchRails = (url, data, options = {}) =>
  fetch(`${getEnv().relativeUrl}${url}`, {
    method: "POST",
    headers: {
      "X-CSRF-Token": document.querySelector('meta[name="csrf-token"]').content,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    ...options,
    ...(data ? { body: JSON.stringify(data) } : null),
  }).then(async (response) => {
    const data = response.headers
      .get("content-type")
      .includes("application/json")
      ? await response.json()
      : { error: `Unexpected response: ${response.status}` };

    return response.ok ? Promise.resolve(data) : Promise.reject(data.error);
  });
