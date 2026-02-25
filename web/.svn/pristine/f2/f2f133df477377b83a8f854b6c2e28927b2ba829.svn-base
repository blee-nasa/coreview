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

The production instance of **CoReview** is deployed manually on datalab using a Capistrano-style directory layout under:

```
/users0/rail_admin2/Rails/_ddtr_review/
```

### Directory Structure

```
_ddtr_review/
├── current/        → Symlink to latest release in /releases/
├── releases/       → Contains full app checkouts for each release
└── shared/
    └── storage/    → Persistent storage for uploaded files
```

---

### Deployment Steps

1. **Checkout latest code into a new release directory using %Y%m%d format to name release:**

```bash
cd /users0/rail_admin2/Rails/_ddtr_review/releases
svn co svn://ruby.larc.nasa.gov/datalab_project/ddtr_review/trunk 20260218  
cd 20260218
```

2. **Install required gems:**

```bash
bundle config set --local deployment true
bundle config set --local without 'development test'
bundle config set --local path 'vendor/bundle'
```

3. **Run database migrations:**

```bash
RAILS_ENV=production bin/rails db:migrate
```

> If `secret_key_base` is not set in `config/secrets.yml`, generate one with `rails secret` and add it under the `production` section.

4. **Precompile assets:**

```bash
RAILS_ENV=production RAILS_RELATIVE_URL_ROOT=/ddtr_review bin/rails assets:precompile
```

5. **Link persistent storage for uploads:**

```bash
ln -s ../../shared/storage storage
```

6. **Create temporary PDF storage directory:**

```bash
mkdir -p tmp/pdfs
```

7. **Update the `current/` symlink to the new release:**

```bash
cd /users0/rail_admin2/Rails/_ddtr_review
ln -sfn releases/20260218 current
```

8. **Restart the Rails application (Apache/Passenger):**

```bash
touch current/tmp/restart.txt
```

---

### Routine Updates

For minor updates (no DB migrations or asset changes):

```bash
cd /users0/rail_admin2/Rails/_ddtr_review/current
svn update
touch tmp/restart.txt
```

---

### Quick Reference: Deployment Commands

| Task                  | Command                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------- |
| Checkout new release  | `svn co .../trunk 20260218`                                                             |
| Install gems          | `bundle install --without development test`                                             |
| Migrate DB            | `RAILS_ENV=production bin/rails db:migrate`                                             |
| Precompile assets     | `RAILS_ENV=production RAILS_RELATIVE_URL_ROOT=/ddtr_review bin/rails assets:precompile` |
| Link shared storage   | `ln -s ../../shared/storage storage`                                                    |
| Switch to new release | `ln -sfn releases/20260218 current`                                                     |
| Restart app           | `touch current/tmp/restart.txt`                                                         |
| Routine update        | `svn update && touch tmp/restart.txt`                                                   |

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