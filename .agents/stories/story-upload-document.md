# Upload a document

An author submits a new document for review, then confirms the uploaded file was stored.

## Prerequisites

- App running via `bun run start` (Docker Compose); Rails serves at http://localhost:3000.
- React bundle built via `bun run build`. If the "Submit new document" page renders empty below the nav bar, the bundle is stale: rebuild and hard-reload.
- Seeded dev database with the author account `test@test.dev` / `testpass`.
- Not signed in (sign out first if needed).
- A small PDF to upload.

## Steps

1. Open http://localhost:3000.
   Redirected to `/user/sign_in`. "Sign in" form with Email, Password, Remember me, and a Sign in button.
2. Enter `test@test.dev` / `testpass` and click Sign in.
   Dashboard at `/` with a green "Signed in successfully." banner. Nav shows Submit new document, List in-review, List completed, Archive. "Your documents in review" table lists the seeded documents.
3. Click "Submit new document" in the nav.
   `/documents/new` shows the "Submit new document" form: Title*, Authors* (current user pre-filled as the first row with reorder arrows, a remove icon, and an "Add another author ..." dropdown), a Document fieldset (Document Type*, Subject Category*, each with a disabled "other" text box beside it), a Conference fieldset (Name, Date, Location, Presenter), Availability, WBS, Due Date, Notes, a File* dropzone reading "Drag & drop a file here, or click to browse ...", a preview card reading "No Title Provided", and Submit / Clear buttons.
4. Type a title.
   The preview card heading updates live to the typed title.
5. Choose Document Type "TM (Technical memorandum)" and Subject Category "Metallic materials".
   Preview subtitle reads "TM (Technical memorandum) · Metallic materials". The "other" text boxes stay disabled.
6. Choose Availability "Publicly Available", enter a WBS, pick a Due Date, and type Notes.
   Preview card gains DUE DATE, WBS, AVAILABILITY, and NOTES rows with the entered values.
7. Drop or browse a PDF onto the File area.
   Dropzone text is replaced by the file name. Preview card gains a FILE row with the file name.
8. Click Submit.
   Browser navigates to the dashboard `/`. The new document is the first row of "Your documents in review": Submitted, the title, TM, today's timestamp under Last revised, and the chosen due date. No success toast or flash banner is shown.
9. Click the new document's title.
   `/documents/:id/edit` "Update document" page (legacy Rails) with every field populated and green check marks. Activities table lists "Initial submission" with the timestamp and "Due date". Reviewers table lists the author as Point of contact. No file link is shown here.
10. Click "View revisions".
    `/documents/:id/attached_files` shows "Revisions for <title>" with one row: "Original submission", upload time, a "Set Version Tag" button, a "Download content" link pointing at the uploaded PDF, and a greyed-out "Download notes".

## Notes

- Each run creates a new document. Remove it afterwards with the red × in the dashboard's Delete column if a clean slate is needed.
