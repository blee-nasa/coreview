# CoReview - Ruby on Rails

## Description

This repo is a containerized version of the [CoReview](https://datalab.larc.nasa.gov/ddtr_review) app.

> [!NOTE]
> CoReview currently lives on **datalab** in three instances:
>
> | Instance | URL | Path |
> |---|---|---|
> | Production | [https://datalab.larc.nasa.gov/ddtr_review](https://datalab.larc.nasa.gov/ddtr_review) | `/users0/rail_admin2/Rails/_ddtr_review/current` |
> | Staging | [https://datalab.larc.nasa.gov/coreview_staging](https://datalab.larc.nasa.gov/coreview_staging) | `/users0/rail_admin2/Rails/_coreview_staging/current` |
> | SMCB | [https://datalab.larc.nasa.gov/smcb_review](https://datalab.larc.nasa.gov/smcb_review) | `/users0/rail_admin2/Rails/_smcb_review/current` |

## Requirements

- [Git](https://git-scm.com/install/) (Optional; just [download a zip](https://github.com/blee-nasa/coreview/archive/HEAD.zip) otherwise)
- [Docker](https://www.docker.com/get-started/)
- [Bun](https://bun.sh) and [Node](https://nodejs.org) for the React builds

## Using the local development environment

> [!IMPORTANT]
> You will need [Docker](https://docker.com) installed on your **local machine** to run this dev environment.

To get started, clone the repo and compose the environment (or unzip the downloaded archive):

```
git clone https://github.com/blee-nasa/coreview.git
```

```
cd coreview
```

```
docker compose up
```

Docker will then download the images, install dependencies, and start `rails` (Puma), `mariadb`, and `nginx`. Keycloak is opt-in: when enabling `OIDC_LOGIN_ENABLED`, also set `COMPOSE_PROFILES=oidc` in `.env` to start the bundled identity service. Compose profiles are independent of Rails' OIDC setting; leave both unset for password login. Only `nginx` is published to the host; it proxies Rails at `/` and, when running, Keycloak at `/kc`.

By default `docker compose up -d` runs **production mode** on port 8473 (override with `RAILS_PORT`) from the built image, with uploads in the `rails_storage` volume. Compose refuses to start without `DB_PASS`, and Rails refuses to start without `SECRET_KEY_BASE` (plus `OIDC_CLIENT_SECRET` when `OIDC_LOGIN_ENABLED` is set). Production does not seed test accounts; set `RESPONSIBLE_DEVELOPER_EMAIL` and `RESPONSIBLE_DEVELOPER_NAME` to create the first admin, whose temporary password is printed once to `docker compose logs rails`.

For dev mode, copy `.env.example` to `.env` (gitignored). Then `docker compose up -d` and `bun run start` both serve dev mode on the same port. `bun run start` falls back to `.env.example` when `.env` is absent. Dev mode adds `compose.dev.yml` through `COMPOSE_FILE`, which bind-mounts the source tree into the container.

### Multiple Docker instances

Use a separate checkout and `.env` for each instance. Set a unique, stable `COMPOSE_PROJECT_NAME` and an unused `RAILS_PORT` in each `.env`, for example:

| Instance | COMPOSE_PROJECT_NAME | RAILS_PORT | URL_PREFIX |
|---|---|---|---|
| Production | ddtrb | 8473 | /ddtr_review |
| Staging | coreview-staging | 8474 | /coreview_staging |
| SMCB | smcb-review | 8475 | /smcb_review |

Set `PUBLIC_ORIGIN=https://datalab.larc.nasa.gov` for these examples and forward each public path to its instance's port as described below. Each production `.env` must supply its own secrets (`DB_PASS`, `SECRET_KEY_BASE`, and `OIDC_CLIENT_SECRET` when OIDC login is enabled). Do not retain the development settings from `.env.example`: use `COMPOSE_FILE=compose.yml` and `RAILS_ENV=production`, and omit `KEYCLOAK_COMMAND`, `KEYCLOAK_USERS`, and the localhost `OIDC_ISSUER` override to use production defaults.

Run `docker compose up -d --build` from each checkout. Compose scopes containers, networks, database storage, uploads, and socket volumes to the project; service names such as `mariadb` still resolve within that project's network. Use `docker compose exec rails ...` and `docker compose logs rails` from the relevant checkout instead of fixed container names.

For an existing deployment, preserve its current project name (for example, `ddtrb` for volumes named `ddtrb_mariadb_data` and `ddtrb_rails_storage`). Changing it selects new, empty volumes, not the existing data. Stop the old deployment with `docker compose down` from its checkout before recreating it with automatic container names; do not use `down -v`, which deletes its data volumes. Do not remove another instance's containers to resolve a name conflict.

### Behind a reverse proxy

Set `PUBLIC_ORIGIN` and `URL_PREFIX` to the public address (for example `https://datalab.larc.nasa.gov` and `/mrl_app`) and forward to `RAILS_PORT`. The proxy may keep or strip the prefix; nginx adds it back when it is missing. Keycloak redirect URIs, OIDC endpoints and links derive from these two values. Apache's `mod_proxy` already sends `X-Forwarded-Host`; nginx passes it and `X-Forwarded-Proto` through.

```apache
RedirectMatch 301 ^/mrl_app$ /mrl_app/
<Location "/mrl_app/">
    ProxyPass        "http://127.0.0.1:3040/"
    ProxyPassReverse "http://127.0.0.1:3040/"
    RequestHeader set X-Forwarded-Proto "https"
</Location>
```

Keycloak reads the realm's redirect URIs and client secret only when it first imports the realm. After changing `PUBLIC_ORIGIN`, `URL_PREFIX` or `OIDC_CLIENT_SECRET` on an existing database, update the `coreview` client in the Keycloak admin console.

MariaDB initializes the separate `keycloak` database and grants access to the configured `DB_USER` on first startup. For an existing database volume created before the init scripts were mounted, apply the non-destructive repair once:

```sh
docker compose exec -T mariadb sh < apps/rails/db/docker-entrypoint-initdb.d/02-keycloak-db.sh
```

If Keycloak was already running when OIDC was disabled, stop it with `docker compose --profile oidc stop keycloak`; subsequent plain `docker compose up -d` commands will not start it. Do not delete database volumes to repair authentication setup.

The Rails app can be accessed at [localhost:8473](http://localhost:8473).

"Sign in with card" on the login page goes through Keycloak, proxied by nginx at [localhost:8473/kc](http://localhost:8473/kc/admin) (admin console: `admin` / `admin`; its port is not published), which redirects back to `/auth`. The `coreview` realm is imported from `keycloak/coreview-realm.json`. In dev, `KEYCLOAK_USERS=./keycloak/users/dev.json` also imports the seeded accounts (password `testpass`) plus `stranger@test.dev`, who has no CoReview account and is turned away; production imports no users. In production the redirect URI is `<domain>/<instance_name>/auth`, configured with the `OIDC_*` keys in `application.yml`.

Assuming you have the right local copy of Ruby, you can also run the rails server yourself without the Docker container by running `rails s` in the `apps/rails/` directory.

## React frontend

The Rails views are being replaced by React, which lives in two places:

- `apps/react/` holds **islands**: components mounted into existing Rails views. `bun run build` (or `bun run build:watch`) compiles them into the bundle Rails serves.
- `apps/spa/` is the **single-page app** that will eventually replace the Rails views entirely. `bun run build:spa` (or `bun run build:spa:watch`) compiles it into `apps/rails/public/spa/`, and Rails serves it at [localhost:8473](http://localhost:8473/) to everyone who hasn't opted out of CoReview 2.0; opted-out users get the classic Rails pages at the same URLs. It shares the login session with the Rails pages.

Run `bun install` in `apps/react/` and `apps/spa/` once before building.

### Docker development deployment troubleshooting

The staging deployment showed a blank page because its host-mounted `apps/rails/public/spa/` contained an older build whose router expected `/_/`. The current source and image bundle use the root URL correctly. In development mode, rebuilding the Docker image does not replace an existing host SPA bundle: the entrypoint deliberately preserves it for local builds and watchers.

After rebuilding the image, refresh the development mount from that image and reload the browser:

```sh
docker compose exec -T rails sh -c 'cp -r /spa-bundle/. /apps/rails/public/spa/'
```

Alternatively, rebuild from the host with `bun --bun run build:spa`. The explicit Bun runtime avoids using an unsupported host Node version (Node 18 failed with Vite's `styleText` import). The host build also requires writable build output and `apps/spa/node_modules/.vite-temp`; staging's root-owned Vite cache prevented that build, so the image-copy command above was used instead. Production does not use these development bind mounts.

The same deployment had Keycloak restarting because the MariaDB init directory was not mounted and its separate database had never been created. Compose now mounts the init scripts, and the script grants access to the configured database user rather than hard-coding `user`. The existing volume was repaired using the command in the reverse-proxy section, without deleting application data. Since this staging instance has OIDC disabled, Keycloak was then stopped and excluded from normal startup via the opt-in `oidc` profile.

Verification: the public staging root rendered the SPA password sign-in screen, `/coreview_staging/health` returned HTTP 200, and plain `docker compose up -d` left Keycloak stopped. Authenticated workflows were not verified without sign-in credentials.

## Deployment

To update a Docker instance, run `bun run deploy` from its checkout. It fast-forwards the current branch with `git pull --ff-only`, then runs `docker compose down` and `docker compose up -d --build`. Data volumes are kept.

### Legacy Passenger deployment

The `release` and `rollback` scripts still target this setup. The `deploy` steps below describe the old script and no longer apply.

Production ran under Phusion Passenger as the `rail_admin` user, with this layout:

```
~/Rails/<app>/
  current -> releases/<version>/apps/rails   (what Passenger serves)
  releases/<version>/                        (one clone per release branch)
  shared/config/application.yml
  shared/storage/
  shared/log/
```

All deploy commands are run as `rail_admin` from inside a release directory (e.g. `releases/1.1.x`).

### Authentication

`npm run release` clones with the same `origin` URL as the release you run it from. If that is an HTTPS URL to a private GitHub repo, git needs a token. Either store one in a credential helper, or pass it for a single run:

```
GITHUB_TOKEN=$(gh auth token) npm run release -- 1.2.x
```

with `origin` set to `https://x-access-token:${GITHUB_TOKEN}@github.com/blee-nasa/coreview.git`. An SSH remote with a deploy key needs nothing extra.

### Deploying a new release branch

```
su - rail_admin
cd ~/Rails/<app>/releases/<current version>
npm run release -- <new version>
cd ../<new version>
RAILS_RELATIVE_URL_ROOT=/<app path> npm run deploy
```

`release` clones `release/<new version>` into `releases/<new version>` and pins that directory to its branch: `git checkout` of any other branch is reverted with a message (override deliberately with `git config release.branch <branch>`).

`deploy` installs gems and JS dependencies, builds the React bundle and the SPA, precompiles assets, runs database migrations, and only then points `current` at the new release and restarts Passenger. It finishes by polling `/health` and fails if the app does not return 200 within 60 seconds. If any step fails, `current` is left on the previous release.

`RAILS_RELATIVE_URL_ROOT` must be passed on the command line (see #19); the script refuses to run without it.

### Deploying an update to the current release branch

```
su - rail_admin
cd ~/Rails/<app>/releases/<version>
git pull
RAILS_RELATIVE_URL_ROOT=/<app path> npm run deploy
```

### Rolling back

```
cd ~/Rails/<app>/releases/<any version>
npm run rollback -- <previous version>
```

This repoints `current` and restarts Passenger. It refuses a version that was never deployed, and warns if the current release applied migrations the target does not know about — the schema stays ahead of the code, which is fine for additive migrations.

### First deploy on a new host

`shared/config/application.yml` (copy from `apps/rails/config/application.yml.example`) and `shared/storage/` must exist before the first deploy. The deploy script does not create the database schema; run `RAILS_ENV=production rails db:schema:load` once from `current` after the first deploy.

### Testing deployments

A Docker replica of the production host lives outside this repo in `../coreview-deploy-sandbox/`; see its README.

## Support/Contributing

Feel free to submit change requests, bug reports, etc. to **[open issues](https://github.com/blee-nasa/coreview/issues)** on GitHub. You can also submit pull requests, but it might be some time before they're considered.
