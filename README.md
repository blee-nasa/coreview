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

- [Git](https://git-scm.com/install/) (Optional; just [download a zip](https://gitlab.larc.nasa.gov/blee31/coreview/-/archive/main/coreview-main.zip) otherwise)
- [Docker](https://www.docker.com/get-started/)
- [Bun](https://bun.sh) and [Node](https://nodejs.org) for the React builds

## Using the local development environment

> [!IMPORTANT]
> You will need [Docker](https://docker.com) installed on your **local machine** to run this dev environment.

To get started, clone the repo and compose the environment (or unzip the downloaded archive):

```
git clone https://gitlab.larc.nasa.gov/blee31/coreview.git
```

```
cd coreview
```

```
docker compose up
```

Docker will then download the images, install dependencies, and start up the container. In this project, there are three containers specified:

- `rails`, a Ruby on Rails puma server in development mode
- `mariadb`, a MariaDB server
- `phpmyadmin`, a web interface for viewing the database

The Rails app can be accessed at [localhost:3000](http://localhost:3000).

Assuming you have the right local copy of Ruby, you can also run the rails server yourself without the Docker container by running `rails s` in the `apps/rails/` directory.

## React frontend

The Rails views are being replaced by React, which lives in two places:

- `apps/react/` holds **islands**: components mounted into existing Rails views. `bun run build` (or `bun run build:watch`) compiles them into the bundle Rails serves.
- `apps/spa/` is the **single-page app** that will eventually replace the Rails views entirely. `bun run build:spa` (or `bun run build:spa:watch`) compiles it into `apps/rails/public/spa/`, and Rails serves it at [localhost:3000/_/](http://localhost:3000/_/). It shares the login session with the Rails pages, so sign in through Rails first.

Run `bun install` in `apps/react/` and `apps/spa/` once before building.

## Testing convention

- New tests should be written with RSpec under `apps/rails/spec/`.
- Existing Minitest tests under `apps/rails/test/` remain in place and should continue to pass.
- Run both suites before opening a merge request:

```
docker compose exec rails bundle exec rspec
docker compose exec rails bundle exec rails test
```

## Support/Contributing

Feel free to submit change requests, bug reports, etc. to **[open issues](https://gitlab.larc.nasa.gov/blee31/coreview/-/issues)** on gitlab. You can also submit merge requests, but it might be some time before they're considered for incorporation into the `main` branch.
