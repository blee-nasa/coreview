export const rootPath = () => {
    return document.body.dataset.rootPath ?? "/";
};
export const apiUrl = (endpoint: string) => {
    return `${rootPath()}api/${endpoint}`;
};
export const railsUrl = (path: string): string => {
    const url = new URL(path, window.location.origin);
    if (import.meta.env.DEV) url.port = "8473";
    return url.href;
};
/** Performs a full-page load of a Rails path under the current prefix. */
export const redirectToRails = (path = "") => {
    window.location.assign(`${rootPath()}${path}`);
};
