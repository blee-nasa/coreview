export function rootPath() {
  return document.body.dataset.rootPath ?? "/";
}

export function apiUrl(endpoint: string) {
  return `${rootPath()}api/${endpoint}`;
}

/** Performs a full-page load of a Rails path under the current prefix. */
export function redirectToRails(path = "") {
  window.location.assign(`${rootPath()}${path}`);
}
