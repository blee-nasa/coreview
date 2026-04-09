import pkg from '@packageJson';

declare const __BUILD_DATE__: string;

const ENV_DEFAULTS = {
  relativeUrl: '',
  branchName: 'No Branch Name Provided',
  branchNameShort: 'NO_BRANCH',
  images: {} as Record<string, string>,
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
    FALLBACK: 'fallback.svg',
    NASA_LOGO: 'nasa_foot_nasa1.gif',
  }

  static getImage = (image: string) => {
    const env = this.getEnv();
    return env.images?.[image] ?? `${env.relativeUrl}/assets/${image}`;
  };

  static setTitle = ({
    title = "",
  }) => document.title = title.length ? title : this.getAppName();

  static navigateTo = (path: string | { PATH: string }) => {
    const resolved = typeof path === 'string' ? path : path.PATH;
    window.location.assign(`${this.getEnv().relativeUrl}${resolved.startsWith('/') ? '' : '/'}${resolved}`);
  };
}
