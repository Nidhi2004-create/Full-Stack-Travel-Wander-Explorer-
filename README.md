# WanderLust

An Airbnb-style stay-listing app built with Node.js, Express, MongoDB and EJS.

**Features:** browse / search / filter by category, sign up & log in, add / edit / delete your own listings with photo upload,
star reviews (only the author can delete), interactive map for every listing, responsive light UI.

## Run it

1. Install [Node.js 18+](https://nodejs.org) and MongoDB (local) **or** create a free MongoDB Atlas cluster.
2. In this folder:
   ```bash
   npm install
   cp .env.example .env      # Windows: copy .env.example .env
   npm run seed              # loads 29 sample listings + a demo user
   npm start                 # open http://localhost:8080
   ```
3. Demo login: **demo / demo1234** (or create your own account).

## Settings (`.env`)
| Key | Meaning |
|---|---|
| `ATLASDB_URL` | MongoDB connection string (default: local MongoDB) |
| `SESSION_SECRET` | any long random text |
| `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET` | optional Cloudinary keys. Leave empty and photos are saved in `public/uploads` |

Maps use OpenStreetMap (Leaflet) and place lookup uses Nominatim, so **no API keys are needed**.

## Structure
```
app.js            server, sessions, passport, error handling
routes/           listing, review, user routes
controllers/      request logic
models/           Listing, Review, User (Mongoose)
middleware.js     login / owner / review-author checks + validation
schema.js         Joi validation + category list
views/            EJS templates (layouts, includes, listings, users)
public/           css, js, uploads
init/             sample data + seed script
```
