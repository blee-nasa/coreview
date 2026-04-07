# **CoReview Changelog**

All notable changes to this project will be documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

##### **Unreleased**

###### Changed
- Replaced Changelog link with Rails route.

##### **Version 0.1.0** — 2026-04-03

###### Added
- Established semantic versioning. Version tracked in `package.json`; history maintained in `CHANGELOG.md`.
- Release process established: `release/x.y.z` branch flow, MR template with changelog checklist.
- Changelog moved from in-app XML view to `CHANGELOG.md` in the repository. App footer now links to the GitLab repo changelog via `ENV['CHANGELOG_URL']`.

###### Fixed
- Help link on section headers now correctly resolves in production environments where the app is served under a relative URL path.

This file tracks changes made since the 0.1.0 prerelease. See [CHANGELOG-ARCHIVE.md](https://gitlab.larc.nasa.gov/blee31/coreview/-/wikis/Changelog-Archive) for changes previous to 0.1.0.
