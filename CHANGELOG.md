# **CoReview Changelog**

All notable changes to this project will be documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

##### **2.0.0** - UNRELEASED

CoReview 2.0 is a redesigned interface for every part of the document review process. The classic interface is still available: opt out from **Settings**, and opt back in from the classic **Edit Account** page.

###### Added
- **Navigation menu** - open it from the CoReview icon and name in the top-left corner. A welcome message points it out on your first visit, and the icon stays available as you scroll.
- **Home page** - documents waiting on you, documents you submitted, and documents you manage each have their own section. Branch managers also see documents waiting for reviewers. Click any row to open the document, sort by title, and switch to a compact view to fit more on screen.
- **Document page** - details, reviewers, authors, a timeline of the review, and every revision are on one page. Approve, upload revisions, edit document information, download the NF1915 form, set version tags, redact files, and delete the document from the same place.
- **Upload revision** - drop in the revised document, a notes file, or both, and add a message for whoever receives it next.
- **Edit document information** - update the title, authors, type, subject, dates, and other details of a document in review.
- **Archive** - search completed documents by title, author, year, subject, type, point of contact, or whether they're yours or managed by you. Matches are highlighted, more results load as you scroll, and the filters are part of the address, so a search can be bookmarked or shared. View and download files and NF1915 forms straight from the list.
- **Profile** - edit your details in place; each change saves when you leave the field. Change your password or delete your account from the same page.
- **Invite users** - branch managers can invite new users from the navigation menu.
- **Manage users** - administrators can search all accounts and edit names and contact details directly in the list; each change saves as you make it. Change a user's privileges and active status from their permissions action. Accounts that can't be deleted say why.
- **Manage subjects** - administrators can see each subject's display name beside its internal name, rename subjects in place, add new ones, and drag subjects (or use the arrow keys) to set the order they appear in document forms. Subjects in use by documents or groups can't be deleted, and say why.
- **Manage groups** - administrators can rename groups, change their subjects, and add or remove leaders directly in the list, and add new groups from the same page. Subjects already covered by another group are marked, and groups with documents still in review can't be deleted, and say why.
- **Author search** - when adding an author, type to search users by name, email, affiliation, or organization. Close misspellings still match, matching text is highlighted, and a match found outside the name is shown beside it. If nobody matches, add the typed name as an author who isn't in CoReview. Inactive users only appear, marked inactive, when you type their exact name or email.
- **Settings** - opt out of CoReview 2.0. A short countdown takes you to the classic interface, which confirms the change.

###### Changed
- **Faster pages** - pages you've already visited appear immediately and update in the background.
- **Error recovery** - if a page can't load, a message offers to try again without losing what's on screen. If your session expires, you're asked to sign in again and returned to the page you were on.
- **Links** to documents, including those in notification emails, open the matching CoReview 2.0 page, or the classic page if you've opted out.
- Assigning reviewers still uses the classic pages.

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
