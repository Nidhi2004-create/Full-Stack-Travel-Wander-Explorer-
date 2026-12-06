// Run with:  npm run seed
// Wipes listings/reviews, creates a demo user and loads the sample listings.
require("dotenv").config();
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const User = require("../models/user.js");

const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";

// pick a filter category from words in the title
const categoryFor = (title) => {
  const t = title.toLowerCase();
  const rules = [
    [/castle|palace/, "Castles"],
    [/treehouse|dome/, "Domes"],
    [/ski|chalet|snow/, "Arctic"],
    [/lake/, "Lakes"],
    [/island|beach|bungalow|bali|maldives|coast/, "Beach"],
    [/mountain|cabin|banff|montana/, "Mountains"],
    [/safari|farm|cottage|villa in tuscany|oasis/, "Farms"],
    [/loft|penthouse|apartment|brownstone|downtown|canal|city/, "Cities"],
    [/pool|phuket|greece|villa/, "Pools"],
  ];
  for (const [rx, cat] of rules) if (rx.test(t)) return cat;
  return "Trending";
};

(async () => {
  await mongoose.connect(dbUrl);

  let demo = await User.findOne({ username: "demo" });
  if (!demo) demo = await User.register(new User({ username: "demo", email: "demo@wanderlust.test" }), "demo1234");

  await Review.deleteMany({});
  await Listing.deleteMany({});
  const listings = initData.data.map((obj) => ({ ...obj, category: categoryFor(obj.title), owner: demo._id }));
  await Listing.insertMany(listings);

  console.log(`Seeded ${listings.length} listings.`);
  console.log("Demo login -> username: demo   password: demo1234");
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
