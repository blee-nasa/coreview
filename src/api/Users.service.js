export class UsersService {

  static mapUserToDropdownOption = ({ name, id }) => ({
    label: name,
    value: "" + id,
  })

  static mapUsersToDropdownOptions = users =>
    users.map(user => this.mapUserToDropdownOption(user));

}
