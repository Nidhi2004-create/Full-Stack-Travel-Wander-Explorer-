if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user.js");
const ExpressError = require("./utils/ExpressError.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const app = express();
const PORT = process.env.PORT || 8080;
const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";
const secret = process.env.SESSION_SECRET || "dev-only-secret-change-me";

// ---- view engine & static files ----
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));
// libraries are served from node_modules (no CDN needed)
const nm = (p) => path.join(__dirname, "node_modules", p);
app.use("/vendor/bootstrap", express.static(nm("bootstrap/dist")));
app.use("/vendor/fontawesome", express.static(nm("@fortawesome/fontawesome-free")));
app.use("/vendor/leaflet", express.static(nm("leaflet/dist")));

// ---- sessions ----
const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: { secret },
  touchAfter: 24 * 3600,
});
store.on("error", (err) => console.log("ERROR in MONGO SESSION STORE", err));

app.use(
  session({
    store,
    secret,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: true, sameSite: "lax" },
  })
);
app.use(flash());

// ---- auth ----
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// ---- routes ----
app.get("/", (req, res) => res.redirect("/listings"));
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// ---- errors ----
app.all("*", (req, res, next) => next(new ExpressError(404, "Page not found")));

app.use((err, req, res, next) => {
  if (err.name === "CastError") err = new ExpressError(404, "That item could not be found.");
  if (err.name === "MulterError" || /image/i.test(err.message || "")) err.statusCode = err.statusCode || 400;
  const { statusCode = 500, message = "Something went wrong" } = err;
  if (statusCode === 500) console.error(err);
  res.status(statusCode).render("error.ejs", { message, statusCode });
});

// ---- start: connect to the database first, then listen ----
mongoose
  .connect(dbUrl)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`WanderLust running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB. Is it running? Check ATLASDB_URL in .env");
    console.error(err.message);
    process.exit(1);
  });
