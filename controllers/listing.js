const Listing = require("../models/listing.js");
const geocode = require("../utils/geocode.js");
const { fileToImage } = require("../cloudConfig.js");
const { CATEGORIES } = require("../schema.js");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports.index = async (req, res) => {
  const q = (req.query.q || "").trim();
  const category = CATEGORIES.includes(req.query.category) ? req.query.category : "";
  const filter = {};
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: rx }, { location: rx }, { country: rx }];
  }
  if (category) filter.category = category;

  const allListings = await Listing.find(filter).populate("reviews", "rating");
  res.render("listings/index.ejs", { allListings, q, category, categories: CATEGORIES });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs", { categories: CATEGORIES });
};

module.exports.showListing = async (req, res) => {
  const listing = await Listing.findById(req.params.id)
    .populate({ path: "reviews", populate: { path: "author", select: "username" } })
    .populate("owner", "username");

  if (!listing) {
    req.flash("error", "That listing does not exist.");
    return res.redirect("/listings");
  }
  const ratings = listing.reviews.map((r) => r.rating);
  const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
  res.render("listings/show.ejs", { listing, avgRating });
};

module.exports.createListing = async (req, res) => {
  const data = req.body.listing;
  const geometry = await geocode(`${data.location}, ${data.country}`);
  if (!geometry) {
    req.flash("error", "We could not find that location on the map. Please check the spelling.");
    return res.redirect("/listings/new");
  }
  const newListing = new Listing(data);
  newListing.owner = req.user._id;
  newListing.geometry = geometry;
  const image = fileToImage(req.file);
  if (image) newListing.image = image;
  await newListing.save();

  req.flash("success", "New listing created!");
  res.redirect(`/listings/${newListing._id}`);
};

module.exports.renderEditForm = async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    req.flash("error", "That listing does not exist.");
    return res.redirect("/listings");
  }
  res.render("listings/edit.ejs", { listing, categories: CATEGORIES });
};

module.exports.updateListing = async (req, res) => {
  const { id } = req.params;
  const data = req.body.listing;
  const listing = await Listing.findById(id);

  // only call the geocoder again if the place changed
  if (data.location !== listing.location || data.country !== listing.country) {
    const geometry = await geocode(`${data.location}, ${data.country}`);
    if (!geometry) {
      req.flash("error", "We could not find that location on the map.");
      return res.redirect(`/listings/${id}/edit`);
    }
    listing.geometry = geometry;
  }
  listing.set({
    title: data.title,
    description: data.description,
    price: data.price,
    location: data.location,
    country: data.country,
    category: data.category || listing.category,
  });
  const image = fileToImage(req.file);
  if (image) listing.image = image;
  await listing.save();

  req.flash("success", "Listing updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  await Listing.findByIdAndDelete(req.params.id);
  req.flash("success", "Listing deleted.");
  res.redirect("/listings");
};
