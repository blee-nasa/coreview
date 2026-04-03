# CoReview

CoReview (short for Collaborative Review) is a
Rails 7 web application used by the Durability, Damage Tolerance, & Reliability Branch (DDTRB) 
to collaboratively review work products, including journal articles, conference papers, presentations, and abstracts.

---

## Ruby & Rails Versions / Major Libraries

* Ruby: 3.1.1
* Rails: 7.0.3
* Database: MySQL 8
* ActiveStorage
* Devise
* Pundit
* Hexapdf 1.5 for PDF generation

---

## Setup (Development)

### 1. Clone the repository

```bash
svn co svn://ruby.larc.nasa.gov/datalab_project/ddtr_review/trunk trunk_02182026
cd trunk_02182026
````

---

### 2. Ensure correct Ruby version

This project uses **Ruby 3.1.1** (defined in `.ruby-version`).

If using RVM and Ruby 3.1.1 is not installed:

```bash
source ~/.rvm/scripts/rvm
rvm install 3.1.1        # Skip if already installed
ruby -v                  # Should show 3.1.1
```

RVM (or rbenv) will automatically select the correct Ruby version when you enter the project directory.

---

### 3. Install dependencies

```bash
gem install bundler      # Skip if already installed
bundle install
```

---

### 4. Set up the database

If the database does not yet exist:

```bash
bin/rails db:create
bin/rails db:migrate
```

If the database already exists:

```bash
bin/rails db:migrate
```

---

### 5. Run the application

```bash
bin/rails server
```

---

### Assumptions

* Local MySQL server is running.
* `config/database.yml` is configured for the development environment.
* RVM or another Ruby version manager is installed.

---

## Deployment to Production

There are three production instances of CoReview, all hosted on datalab under the `rail_admin2` account:

| Instance         | Path                                               | URL root             | Branch    |
| ---------------- | -------------------------------------------------- | -------------------- | --------- |
| DDTRB CoReview   | `/users0/rail_admin2/Rails/_ddtr_review/`          | `/ddtr_review`       | `main`    |
| SMCB CoReview    | `/users0/rail_admin2/Rails/_smcb_review/`          | `/smcb_review`       | `main`    |
| CoReview Staging | `/users0/rail_admin2/Rails/_coreview_staging/`     | `/coreview_staging`  | `staging` |

Each instance uses a Capistrano-style directory layout:

```
_ddtr_review/
├── current/    → Symlink to the active release's web/ folder
├── releases/   → Full repo checkouts (one per release)
└── shared/
    └── storage/    → Persistent storage for uploaded files
```

Phusion Passenger serves the app via the `current/` symlink, which points to the `web/` subdirectory of the active release. All instances run in production mode.

---

### Deployment Steps

1. **Pull the latest changes:**

```bash
cd /users0/rail_admin2/Rails/_ddtr_review/releases/<release>
git pull
```

2. **Run the deploy script:**

```bash
bash scripts/deploy.sh
```

The script will:
- Build the React bundle using esbuild (Node 18 / npx)
- Precompile Rails assets for production
- Restart Phusion Passenger

> **First-time setup on a new release:** A `.env` file must exist in the repository root. Copy `.env.example` and set `RAILS_RELATIVE_URL_ROOT` to the correct value for this instance. The `.env` file is gitignored and must be created once per checkout.

---

### First Release Setup (New Checkout Only)

When creating a new release directory for the first time:

1. **Clone the repository into a dated release directory:**

```bash
cd /users0/rail_admin2/Rails/_ddtr_review/releases
git clone <repo-url> 20260218
cd 20260218
```

2. **Configure the instance:**

```bash
cp .env.example .env
# Edit .env and set RAILS_RELATIVE_URL_ROOT for this instance

cp web/config/application.yml.example web/config/application.yml
# Edit web/config/application.yml and fill in all values for this instance
```

3. **Create the temporary PDF storage directory:**

```bash
mkdir -p web/tmp/pdfs
```

4. **Update the `current/` symlink to point to the new release's `web/` folder:**

```bash
cd /users0/rail_admin2/Rails/_ddtr_review
ln -sfn releases/20260218/web current
```

5. **Run the deploy script:**

```bash
cd releases/20260218
bash scripts/deploy.sh
```

---

## Credentials

Rails encrypted credentials are stored in:

```
config/secrets.yml
```

---

## Database Backups

Backups are stored in the rail_admin2 account on datalab:

```
/users0/rail_admin2/backups
```

To import a database:

```bash
mysql -u username -p database_name < backup.sql
```

---

## Logs

Production logs:

```
log/production.log
```

---

## Testing

CoReview uses the **Minitest framework**, providing moderate test coverage.

### Types of Tests

* **Unit Tests**: Test models, services, and individual methods in isolation.
  **Locations:**

    * `test/mailers/`
    * `test/models/`
    * `test/services/`
* **Integration or system tests** are **not currently implemented**.
* The **test environment does not use mocking**.

### Test Data and Fixtures

* Fixtures are in `test/fixtures/`, including:

    * `.yml` files for models (e.g., `users.yml`, `documents.yml`)
    * `files/` subdirectory with test upload files

### Running the Test Suite

From the project root:

* **Run all tests**:

  ```bash
  rails test
  ```

* **Run a specific directory**:

  ```bash
  rails test test/models
  rails test test/services
  ```

* **Run a specific file**:

  ```bash
  rails test test/models/user_test.rb
  ```

* **Run a specific test method (by line number)**:

  ```bash
  rails test test/models/user_test.rb:15
  ```

  💡 *Tip:* Use line numbers to target individual test methods. Look up the test method line in the file and pass that number after a colon.

### Continuous Test Stability

The test suite is stable and up-to-date:

✅ 84 runs, 354 assertions, 0 failures

---

## Notes

* Seed data is not currently included.
* Manual verification after deployment is recommended.

```