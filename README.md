# DDTR Review - Ruby on Rails

> [!WARNING]
> ## ⚠️ NOTICE: REPO PATH CHANGING SOON
> The location of this repository will be changing on Monday, April 6 2026.
> Please use the path `https://gitlab.larc.nasa.gov/blee31/coreview` past the above date.

## Description

This repo is a containerized version of the [DDTR Review](https://datalab.larc.nasa.gov/ddtr_review) (CoReview) app.

> [!NOTE]
> DDTR Review currently lives on **datalab**. \
> url: [https://datalab.larc.nasa.gov/ddtr_review](https://datalab.larc.nasa.gov/ddtr_review) \
> path: `/users0/rail_admin2/Rails/_ddtr_review/current/public`

## Requirements

- [Git](https://git-scm.com/install/) (Optional; just [download a zip](https://gitlab.larc.nasa.gov/blee31/ddtrb-document-review/-/archive/main/ddtrb-document-review-main.zip) otherwise)
- [Docker](https://www.docker.com/get-started/)

## Using the example

> [!IMPORTANT]
> You will need [Docker](https://docker.com) installed on your **local machine** to run this dev environment.

To get started, clone the repo and compose the environment (or unzip the downloaded archive):

```
git clone https://gitlab.larc.nasa.gov/blee31/ddtrb-document-review.git
```

```
cd ddtrb-document-review
```

```
docker compose up
```

Docker will then download the images, install dependencies, and start up the container. In this project, there are three containers specified:

- `rails`, a Ruby on Rails puma server in development mode
- `db`, a MariaDB server
- `phpmyadmin`, a web interface for viewing the database

The Rails app can be accessed at [localhost:3000](http://localhost:3000).

Assuming you have the right local copy of Ruby, you can also run the rails server yourself without the Docker container by running `rails s` in the `/app/` directory.

## Roadmap

- Establish an automated production build process

## Support/Contributing

Feel free to submit change requests, bug reports, etc. to **[open issues](https://gitlab.larc.nasa.gov/blee31/ddtrb-document-review/-/issues)** on gitlab. You can also submit merge requests, but it might be some time before they're considered for incorporation into the `main` branch.
