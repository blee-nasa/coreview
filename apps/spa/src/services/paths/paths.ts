export function rootPath() {
  return document.body.dataset.rootPath ?? "/";
}

export function apiUrl(endpoint: string) {
  return `${rootPath()}api/${endpoint}`;
}

/** Full-page load of the Rails app root, which shows the Rails dashboard to a signed-in user. */
export function redirectToRails() {
  window.location.assign(rootPath());
}
