const fetchRails = (url, data, options = {}) => fetch(url, {
  method: "POST",
  headers: {
    'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]').content,
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
  ...options,
  ...(data ? { body: JSON.stringify(data) } : null),
})
  .then(response => {
    console.log({ response })
    if (!response.ok) {
      return response.json().then(err => Promise.reject(err));
    }
    return response.json();
  })
