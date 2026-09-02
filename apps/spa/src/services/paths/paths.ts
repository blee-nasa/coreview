export function rootPath() {
  return document.body.dataset.rootPath ?? "/";
}

export function apiUrl(endpoint: string) {
  return `${rootPath()}api/${endpoint}`;
}
