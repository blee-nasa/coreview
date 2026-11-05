// Mirrors Devise's config.email_regexp so the client agrees with the server.
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+$/;
export const isValidEmail = (email: string): boolean => {
    return EMAIL_PATTERN.test(email);
};
