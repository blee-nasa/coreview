let RAILS_URL = "";

document.addEventListener("DOMContentLoaded", () => {
  RAILS_URL = document.body?.dataset?.env || "";
});

const fetchRails = (url, data, options = {}) => fetch(`${RAILS_URL}${url}`, {
  method: "POST",
  headers: {
    'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]').content,
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
  ...options,
  ...(data ? { body: JSON.stringify(data) } : null),
})
  .then(async response => {
    const data = response.headers.get('content-type').includes('application/json')
      ? await response.json()
      : { error: `Unexpected response: ${response.status}` };

    return response.ok ? Promise.resolve(data) : Promise.reject(data.error)
  })
