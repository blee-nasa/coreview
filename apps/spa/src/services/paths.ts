export const rootPath = () => {
    return document.body.dataset.rootPath ?? "/";
};
export const apiUrl = (endpoint: string) => {
    return `${rootPath()}api/${endpoint}`;
};
/** Performs a full-page load of a Rails path under the current prefix. */
export const redirectToRails = (path = "") => {
    window.location.assign(`${rootPath()}${path}`);
};
