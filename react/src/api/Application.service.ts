import pkg from '@packageJson';

declare const __BUILD_DATE__: string;

const ENV_DEFAULTS = {
  relativeUrl: '',
  branchName: 'No Branch Name Provided',
  branchNameShort: 'NO_BRANCH',
}

export class ApplicationService {

  static getEnv = () => JSON.parse(document.body?.dataset?.app || JSON.stringify(ENV_DEFAULTS));
  static getAppName = (): string => pkg.displayName || pkg.name;
  static getVersion = (): string => pkg.version;

  static getBuildDate = (): string =>
    new Date(__BUILD_DATE__).toLocaleDateString(
      'en-GB',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    );

  static ROUTES = {
    ROOT: {
      PATH: "/",
    },
    ASSIGNMENTS: {
      PATH: "/assignments",
    },
    CHANGELOG: {
      PATH: "/changelog",
    },
  }

  static IMAGES = {
    FALLBACK: `${this.getEnv().relativeUrl}/assets/fallback.svg`,
    NASA_LOGO: `${this.getEnv().relativeUrl}/assets/nasa_foot_nasa1.gif`,
  }

  static setTitle = ({
    title = "",
  }) => document.title = title.length ? title : this.getAppName();

  static navigateTo = (path: string | { PATH: string }) => {
    const resolved = typeof path === 'string' ? path : path.PATH;
    window.location.assign(`${this.getEnv().relativeUrl}${resolved}`);
  };
}
