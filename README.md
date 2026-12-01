# authApp

Module 4 Week 2 Day 1 Homework: a login feature that authenticates a username and
password locally with **Passport** (session-based, `passport-local-mongoose`),
**Express** and **MongoDB** (Mongoose).

## Run

```bash
npm install
brew services run mongodb-community     # or: mongod
node index.js                           # App listening on port 3000
```

Open http://localhost:3000 — you are redirected to the login page.

Test users (created automatically on the first run, passwords are salted and hashed):

| Username | Password |
|---|---|
| paul | paul |
| joy  | joy  |
| ray  | ray  |

## Routes

| Route | Guarded | Description |
|---|---|---|
| `GET /login` | no | Login form (`html/login.html`), shows `?info=` error messages |
| `POST /login` | no | `passport.authenticate('local')`, redirects to `/` or back to `/login?info=...` |
| `GET /` | yes | Welcome page, loads the username from `/user` with XMLHttpRequest |
| `GET /private` | yes | Admin area |
| `GET /user` | yes | Returns the logged-in user as JSON |
| `GET /logout` | no | Ends the session and shows `html/logout.html` |

Users are stored in the `MyDatabase` database, `userInfo` collection
(`db.userInfo.find()` in the mongo shell shows the salt and hash fields).
