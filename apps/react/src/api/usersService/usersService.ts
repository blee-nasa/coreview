export const mapUserToDropdownOption = ({ name, id }) => ({
  label: name,
  value: "" + id,
});

export const mapUsersToDropdownOptions = (users) =>
  users.map((user) => mapUserToDropdownOption(user));
