// Same rule as the SPA login page (apps/spa/src/pages/home/login): valid email and a non-empty password.
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+$/;

const form = document.getElementById("kc-form-login");
const email = document.getElementById("username");
const password = document.getElementById("password");
const submit = form.querySelector("button[type=submit]");

function update() {
  submit.disabled = !(EMAIL_PATTERN.test(email.value) && password.value.length > 0);
}

form.addEventListener("input", update);
form.addEventListener("change", update);
window.addEventListener("pageshow", update);
update();
