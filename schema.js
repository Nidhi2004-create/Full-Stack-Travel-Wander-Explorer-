const Joi = require("joi");

const CATEGORIES = [
  "Trending", "Rooms", "Cities", "Mountains", "Castles",
  "Pools", "Camping", "Farms", "Arctic", "Domes", "Lakes", "Beach",
];

module.exports.CATEGORIES = CATEGORIES;

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().trim().required(),
    description: Joi.string().trim().required(),
    location: Joi.string().trim().required(),
    country: Joi.string().trim().required(),
    price: Joi.number().required().min(0),
    category: Joi.string().valid(...CATEGORIES).allow("", null),
    image: Joi.any(),
  }).required(),
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().required().min(1).max(5),
    comment: Joi.string().trim().required(),
  }).required(),
});
