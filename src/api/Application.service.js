export class ApplicationService {
  static APPLICATION = {
    NAME: "CoReview",
  }

  static RAILS_URL = document.body?.dataset?.env || "";

  static ROUTES = {
    ASSIGNMENTS: {
      PATH: "/assignments",
    }
  }

  static setTitle = ({
    title = "",
    // }) => document.title = `${title.length ? `${title} • ` : ''}${this.APPLICATION.NAME}`;
  }) => document.title = title.length ? title : this.APPLICATION.NAME;

  static navigateTo = (path) => window.location.assign(`${this.RAILS_URL}${path}`);
}

