# **CoReview Changelog**

All notable changes to this project will be documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

##### **1.2.20** - 2026-11-03

###### Fixed
- Version tags can only be set after a document's final review is complete.
- Document type labels now display consistently across document lists, assignments, and notifications.
- First-reviewer choices continue to exclude document authors when falling back to management reviewers.

##### **1.2.19** - 2026-10-29

###### Fixed
- Revisions uploaded during **final review** of a document that went through the editorial committee now email the author (or the final reviewer, when the author uploads) instead of branch management.

##### **1.2.18** - 2026-10-28

###### Added
- Authorized users can redact sensitive documents by permanently deleting their stored files; unavailable downloads are disabled with a redaction notice.

##### **1.2.16** - 2026-09-14

###### Fixed
- Corrected a bug in which **NF1915 downloads** stopped working after a new major version deployment.

##### **1.2.0** - 2026-09-03

###### Added
- **Submit new document** has been rebuilt from the ground up:
  - Drag and drop your file onto the page, or click to browse for it.
  - Authors are managed in a table. Pick from the list of known users or add someone who isn't in the system, click any cell to edit their name, affiliation, phone, or email, and reorder them with the arrows.
  - Document type and subject category are now dropdowns, with a box to fill in when "Other" is chosen.
  - A preview shows how the document information will appear as you fill in the form.
  - Problems are flagged before anything is sent. The message lists what needs fixing, and clicking an item jumps to that field. Due dates and conference dates can no longer be set in the past.
  - What you've typed is kept for two hours, so an accidental refresh or navigating away doesn't lose your work. The file needs to be selected again.
  - After submitting, a confirmation appears and you're returned to the homepage.

###### Fixed
- **Sign-in** no longer fails with "The change you wanted was rejected" after using another CoReview instance on the same host. Each instance now sets its own session cookie, so everyone is signed out once after this update.

##### **1.1.21** - 2026-08-27

###### Fixed
- Small UI tweaks
- **Document submission** no longer fails when titles exceed 255 characters or contain non-printable characters from PDF copy/paste.
- **Sign-in page** no longer shows a spurious "You need to sign in" message when navigating directly to the root URL.

###### Added
- **Inactive users** - administrators can now mark users as inactive, removing them from reviewer selection dropdowns while preserving their records.
- **Assign Reviewers** tasks now appear in the "Your actions" section on the homepage for branch managers and group leaders.
- **Notification emails** now include direct links to the document page or reviewer assignment page instead of generic "sign in" text.
- **Version tags** - document versions on completed documents can now be tagged with their post-approval lifecycle state: Branch Approved (auto-applied on final approval), STRIVES Approved, Submitted to Journal, or Accepted by Journal. Tags are visible on the revision history page and can be updated by the corresponding author or branch management.
- **Revision history tags** now render as compact colored badge pills with click-to-change controls for authorized users, replacing the older dropdown + Set workflow.
- **Point of Contact** — submitting a document no longer prevents the submitter from being assigned as a reviewer. The submitter is now labeled "Point of Contact" rather than "Corresponding Author." When starting a new submission, the submitter's information is pre-populated in the author list and can be removed if they are submitting on behalf of someone else.

##### **1.0.0** - 2026-04-21

###### Added
- The **reviewer assignment screen** now shows document information: title, authors, document type, subject, notes, and due date, so reviewers can be assigned with full context visible on the same page.
- Added a temporary **favicon**.

###### Fixed
- **Changelog link** in the app footer now works correctly.
- The **invitation email** now contains a clickable link instead of a plain-text URL.
- **Reviewer assignment** now correctly advances the document to committee review when no initial reviewer is selected but a committee chair is assigned. Previously, two incorrect status messages appeared in this scenario.
- **Reviewer reassignment** now correctly advances the document to the next phase when the initial reviewer is removed - to committee if a committee is assigned, or to final review if only a final reviewer remains.

###### Changed
- **CoReview Branding** and **Branch Names** now show in the header and footer.
- **Email subject lines** now use consistent CoReview branding: all notification emails include "CoReview" and the branch short name in the subject.
- **Email footer** is now included in all outgoing emails with support links and a bug report link.

##### **Prerelease Version** — 2026-04-03

###### Fixed
- **Help links** throughout the app now work correctly when the app is accessed via a URL path prefix.

This file tracks changes made since the prerelease. See [CHANGELOG-ARCHIVE.md](https://gitlab.larc.nasa.gov/blee31/coreview/-/wikis/archive/Changelog-Archive) for changes previous to what's documented here.
