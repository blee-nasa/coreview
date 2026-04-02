class ApplicationService {
  static APPLICATION = {
    NAME: "CoReview",
  }

  static setTitle = ({
    title = "",
    // }) => document.title = `${title.length ? `${title} • ` : ''}${this.APPLICATION.NAME}`;
  }) => document.title = title.length ? title : this.APPLICATION.NAME;
}

if (typeof module !== "undefined") {
  module.exports = { ApplicationService };
}
