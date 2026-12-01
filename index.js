/*  EXPRESS SETUP  */

const express = require('express');
const app = express();

app.use(express.static(__dirname));

const bodyParser = require('body-parser');
const expressSession = require('express-session')({
  secret: 'secret',
  resave: false,
  saveUninitialized: true,
  cookie: {
    secure: false,   // true would only send the cookie over HTTPS
    maxAge: 60000    // session cookie expires 60 seconds after login (for testing)
  }
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(expressSession);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('App listening on port ' + port));


/*  PASSPORT SETUP  */

const passport = require('passport');

app.use(passport.initialize());
app.use(passport.session());


/* MONGOOSE SETUP */

const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose');

// The slides also pass { useNewUrlParser: true, useUnifiedTopology: true }.
// Those options were removed from newer Mongoose versions (Mongoose 9 throws
// an error if you pass them), so they are left out.
mongoose.connect('mongodb://localhost/MyDatabase');

const Schema = mongoose.Schema;
const UserDetail = new Schema({
  username: String,
  password: String
});

UserDetail.plugin(passportLocalMongoose);
const UserDetails = mongoose.model('userInfo', UserDetail, 'userInfo');


/* PASSPORT LOCAL AUTHENTICATION */

passport.use(UserDetails.createStrategy());

passport.serializeUser(UserDetails.serializeUser());
passport.deserializeUser(UserDetails.deserializeUser());


/* ROUTES */

const connectEnsureLogin = require('connect-ensure-login');

app.post('/login', (req, res, next) => {
  passport.authenticate('local',
  (err, user, info) => {
    if (err) {
      return next(err);
    }

    if (!user) {
      // info is the error from passport-local-mongoose, e.g.
      // "Password or username is incorrect"
      return res.redirect('/login?info=' + encodeURIComponent(info.message || info));
    }

    req.logIn(user, function(err) {
      if (err) {
        return next(err);
      }

      return res.redirect('/');
    });

  })(req, res, next);
});

app.get('/login',
  (req, res) => res.sendFile('html/login.html',
  { root: __dirname })
);

app.get('/',
  connectEnsureLogin.ensureLoggedIn(),
  (req, res) => res.sendFile('html/index.html', {root: __dirname})
);

app.get('/private',
  connectEnsureLogin.ensureLoggedIn(),
  (req, res) => res.sendFile('html/private.html', {root: __dirname})
);

app.get('/user',
  connectEnsureLogin.ensureLoggedIn(),
  (req, res) => res.send({user: req.user})
);

app.get('/logout',
  (req, res) => {
    req.logout(() => {
      //res.send("You are log out");
      res.sendFile('html/logout.html',{ root: __dirname })
    })
});


/* REGISTER SOME USERS */

// The slides say to run these 3 lines once and then comment them out.
// Here each user is only registered if it doesn't exist yet, so it is safe
// to keep running `node index.js` without getting a "user already exists" error.
const seedUsers = [
  { username: 'paul', password: 'paul' },
  { username: 'joy',  password: 'joy'  },
  { username: 'ray',  password: 'ray'  }
];

seedUsers.forEach(async ({ username, password }) => {
  try {
    if (!(await UserDetails.findOne({ username }))) {
      await UserDetails.register({ username: username, active: false }, password);
      console.log('Registered user: ' + username);
    }
  } catch (err) {
    console.log('Could not register ' + username + ': ' + err.message);
  }
});
