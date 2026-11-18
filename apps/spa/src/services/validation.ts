const DEVISE_EMAIL_REGEXP = /^[^@\s]+@[^@\s]+$/;
export const isValidEmail = (email: string): boolean => {
  return DEVISE_EMAIL_REGEXP.test(email);
};
