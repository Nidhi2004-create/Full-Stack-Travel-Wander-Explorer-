const path = require("path");
const multer = require("multer");

// Use Cloudinary when keys are provided, otherwise save to public/uploads.
const useCloudinary =
  process.env.CLOUD_NAME && process.env.CLOUD_API_KEY && process.env.CLOUD_API_SECRET;

let storage;
let cloudinary = null;

if (useCloudinary) {
  cloudinary = require("cloudinary").v2;
  const { CloudinaryStorage } = require("multer-storage-cloudinary");
  cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
  });
  storage = new CloudinaryStorage({
    cloudinary,
    params: { folder: "wanderlust_DEV", allowed_formats: ["png", "jpg", "jpeg", "webp"] },
  });
} else {
  storage = multer.diskStorage({
    destination: path.join(__dirname, "public", "uploads"),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
    },
  });
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(png|jpe?g|webp)$/.test(file.mimetype)) return cb(null, true);
    cb(new Error("Only PNG, JPG or WEBP images are allowed."));
  },
});

// turn multer's file object into { url, filename }
const fileToImage = (file) => {
  if (!file) return null;
  const url = /^https?:/.test(file.path) ? file.path : `/uploads/${file.filename}`;
  return { url, filename: file.filename };
};

module.exports = { cloudinary, storage, upload, fileToImage };
