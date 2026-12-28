# MIPER Campus Portal

A college portal for Mother Theresa Institute of Pharmaceutical Education and Research. It uses plain HTML, CSS and JavaScript with Firebase (login and Firestore database).

## Check this first

Use the latest `profile.js` and `admin.html`. The older copies cause two problems:

- The new Profile design in `extras.js` stops with an error, because fields such as Father and Permanent address do not exist.
- The admin's "View profile" does not show the new details.

To check: search `profile.js` for `sscSchool`, and `admin.html` for `achievements`. If the word is missing, the file is old.

## 1. Pages

| Page | Who uses it | What it does |
|---|---|---|
| `index.html` | Students, faculty | Log in, ask for an account, reset password |
| `dashboard.html` | Students, faculty | Menu, dashboard, settings and profile |
| `faculty.html` | Faculty | Classes, attendance, settings |
| `admin.html` | Admin | Approve requests, manage users, post notices |

## 2. All files

| File | Loaded by | What is inside |
|---|---|---|
| `index.html` | — | Login form, sign-up form, terms box |
| `app.js` | index | Login checks, sign-up request, request status, forgot password |
| `intro.js` | index | Opening logo animation (once per browser tab) |
| `dashboard.html` | — | Sidebar menu, its styles and script, settings styles |
| `profile.js` | dashboard | Profile, academic details, security, preferences, help; saving the profile |
| `extras.js` | dashboard | Settings tabs, ID card, emergency contact, documents, save bar, new designs |
| `admin.html` | — | Admin login, request and user tables, approve, reject, block, view profile |
| `admin-menu.js` | admin | Admin side menu |
| `tickets.js` | admin | Messages from users: reply, resolve, delete |
| `notice.js` | index, dashboard, admin | Admin: notice box. Others: scrolling notice (`faculty.html` shows the notice itself) |
| `facts.js` | index, admin, dashboard, faculty | Built-in student facts and faculty teaching tips |
| `ui.js` | index, admin | College header, show password, floating labels, daily fact |
| `theme.js` | all three | Six colour themes |
| `style.css` | all three | Common styles |
| `firebase-config.js` | scripts using Firebase | Connects to your Firebase project |
| `firestore.rules` | Firebase Console | Who can read and write data |
| `logo.png`, `campus.jpg` | pages | Logo and background photo |

### Parts of extras.js

1. **Top part:** Settings tabs, completion bar, ID card, documents and unsaved-changes bar.
2. **`// ---- settings design ----`:** tab ticks, flip card, photo dragging, theme cards, skill tags, password meter.
3. **`// ---- profile design ----`:** icons, view and edit modes, blood group buttons, education timeline, achievements.

## 3. How it works

### New account

1. The user sends a request from `index.html`.
2. The admin clicks **Approve** in `admin.html`.
3. The account is created and a password link is emailed.
4. The user sets a password and logs in.

### Login checks

- **Student:** email, password and Roll No.
- **Faculty:** email, password, department and College ID.
- Blocked users cannot log in.

### Profile

The user edits in Settings and clicks **Save**. `profile.js` saves profile fields. `extras.js` saves emergency contact and documents.

## 4. Database (Firestore)

| Collection | Stores | Who can change it |
|---|---|---|
| `requests` | Account requests | Anyone can create; admin manages |
| `status` | Pending, approved or rejected | Anyone can create "pending"; admin changes |
| `users` | Name, role, email, mobile, Roll No or department | Admin; users can change only their mobile |
| `profiles` | Photo and profile details | The owner |
| `extras` | Emergency contact, text size, documents | The owner |
| `tickets` | Messages to admin and replies | Users create; admin replies and deletes |
| `settings` | Fact of the day | Admin |
| `site` | Notice text | Admin |
| `classes` | Allotted classes and students | Admin |
| `attendance` | Present and absent Roll Nos | Faculty, for their own classes; admin reads |
| `private` | Attendance sheet links | Admin |

The owner and admin can read `profiles`, `extras` and their `tickets`.

## 5. Setup and run

1. In Firebase, turn on **Authentication → Email/Password**.
2. Paste `firestore.rules` into **Firestore → Rules** and click **Publish**.
3. For the admin: create the login in Authentication, then add `users/{that user's UID}` with `role: "admin"`. The email must match the one in `firestore.rules`.
4. Keep all files in one folder.
5. In VS Code, open `index.html` with **Live Server**. Double-clicking the file will not work.

### App Check (optional, against spam requests)

1. In Google Cloud Console, create a reCAPTCHA Enterprise website key for your domain.
2. In Firebase → App Check, register the web app with that key.
3. Paste the key into `SITE_KEY` in `firebase-config.js` and upload the file.
4. Check the App Check metrics, then turn on enforcement for Firestore.

Once enforced, `localhost` (Live Server) needs a debug token.

## 6. Where to change things

| To change | Open |
|---|---|
| Sidebar menu names | `dashboard.html`, `groups` and `subs` |
| Profile fields | `profile.js` (form and `keys`), `firestore.rules`, `admin.html` |
| Departments | `index.html` (both lists) |
| Daily facts and teaching tips | Admin → Fact of the day, or `facts.js` |
| Themes | `theme.js` (names) and `style.css` (colours) |
| Admin email | `firestore.rules` |
| Firebase project | `firebase-config.js` |

## 7. Problems and fixes

| Problem | What to check |
|---|---|
| "Could not save" | Publish the latest rules |
| Blank page or nothing works | Press F12 and read the red error in Console |
| Old design still shows | Press Ctrl+F5 |
| Admin cannot log in | `users` record has `role: "admin"` and the email matches the rules |

## 8. Not finished yet

- Activity, Study Materials, Schedule, Projects and Reports are empty pages.
- The sidebar **Messages** panel is empty. Replies appear in **Settings → Help**.
- Anyone who knows an email address can check its request status.
