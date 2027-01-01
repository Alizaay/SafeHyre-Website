# SafeHyre Website (Standalone Landing Page)

Standalone marketing and landing website for **SafeHyre**, separated from the main SafeHyre software repository so it can be developed, hosted, and deployed independently while linking directly to the SafeHyre application.

## Folder Structure

```text
safehyre website/
├── api/                       # Vercel serverless content API
├── public/
│   ├── brand/
│   ├── hero/
│   └── images/
├── server/                    # Shared API: auth, sanitising, local or Blob storage
├── src/
│   ├── admin/                 # Website Admin for this marketing site
│   ├── components/
│   ├── content/               # Default page content and public content loader
│   ├── config/
│   │   └── software.js
│   ├── site/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js             # Dev server on port 3001, with the local content API
```

## Pages on this website

This site explains the software. Organisation login and registration are not included.

- `/` — Home
- `/software` — What SafeHyre is, part by part
- `/how-it-works` — Invitation to Ready to Hire and training
- `/roles` — Company admin, HR, applicant, employee
- `/sectors` — What is ready now, and what uses the same workspace
- `/plans` and `/pricing` — Organisation plans
- `/team` — Who looks after the software
- `/blog` — Explanations of the records SafeHyre keeps
- `/testimonials` — Example situations, labelled as examples
- `/faq` — Direct answers
- `/contact` — Demo, sales, and support
- `/admin` — Website Admin for this marketing site, opened from the **Website admin login** button

## Linking to the SafeHyre Software

Organisation login and registration are not on this marketing site. They belong to the separate SafeHyre software.

Remaining software links (`Candidate Pool`, applicant/employee sign-in, `Terms`, `Privacy Policy`) are configured in `src/config/software.js` using `VITE_SOFTWARE_URL`:

- **Local development:** `VITE_SOFTWARE_URL=http://localhost:3000` (runs alongside SafeHyre on port `3000`, while this website runs on port `3001`).
- **Production:** Update `.env` (or your hosting provider's environment variables) to your live software URL, e.g.:
  ```env
  VITE_SOFTWARE_URL=https://app.safehyre.co.uk
  VITE_CALENDLY_URL=https://calendly.com/safehyre
  ```

### Linked Software Routes
- `/login` — Applicant and employee sign-in only (organisation login is not linked from this site)
- `/join` — Candidate Sharing Pool
- `/legal/terms` — Terms & Conditions
- `/legal/privacy` — Privacy Policy

## Website Admin

`/admin` is a sign-in protected editor for this marketing website. It is labelled **Website Admin** so it is not confused with the SafeHyre software admin dashboard. The Website Admin layout follows the software dashboard shell: teal sidebar, page header, cards, and the same sign-in styling. The two systems stay separate.

The software product, linked through `VITE_SOFTWARE_URL`, has its own admin dashboard, accounts, and billing. Website Admin is fully independent of that product:

- It has its own sign-in, credentials, session cookie, and content storage.
- It does not call the software backend, database, or software accounts.
- Editing plan names, prices, or features here changes only what this marketing website displays. It does not change software billing or subscriptions.
- Public links from this website to the software stay as they are.

Website Admin is not organisation login, and it is not applicant or employee sign-in. The public header has a fixed **Website admin login** button that opens `/admin`. Content edits cannot remove that button. `/admin` stays out of search indexing.

Only the one configured admin can sign in. There is no sign-up or registration. Dashboard screens stay behind that sign-in, and every save or upload is checked on the server. If `ADMIN_USERNAME`, `ADMIN_PASSWORD`, or `ADMIN_SESSION_SECRET` is missing, sign-in fails closed. Repeated wrong passwords are limited for 15 minutes after 5 failed attempts.

Website Admin edits eight sections only: Home, Plans, Software, Team, Blog, Testimonials, FAQ, and Contact. Header, footer, How it works, Roles, and Sectors stay on their built-in defaults. Organisation plans are shared, so a price or feature change appears on both the homepage and the Plans page. Home can also take an optional picture and key points. Those blocks stay hidden until they are filled in.

Pictures are changed with Upload pictures, ordered thumbnails, Move up, Move down, and Remove. Each picture slot can take several files at once. Click a thumbnail to preview it with Back and Forward. Lists use Add new, Edit, and Delete. Save publishes those changes. Phone photos are resized in the browser before upload. HEIC photos need to be exported as JPEG if the browser cannot convert them.

Each software screenshot card can also take demo videos in MP4, WebM, or MOV, up to 100 MB, plus an optional poster picture. Locally, videos are stored in `.data`. On Vercel they upload from the browser straight to the private Blob store, then play through `/api/media` with Range support so visitors can seek.

Saved text and uploaded pictures are stored on the server, so every visitor sees the same published content. The public site keeps the built-in default content if storage or the API is unavailable.

### Why this storage

Locally, content and uploads are written to the `.data` folder. That folder is gitignored and survives `npm run dev` on the owner's laptop, with no cloud account.

On Vercel the filesystem is ephemeral, so production uses **Vercel Blob**. One Blob store holds the content document and the uploaded images. The owner can create that store in the Vercel dashboard and connect it to this project. No separate database server is required.

Writes and uploads are checked on the server. The browser never receives `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, or `BLOB_READ_WRITE_TOKEN`.

## Run Locally

```powershell
cd "C:\Users\DELL\OneDrive\Desktop\safehyre website"
copy .env.example .env
```

Edit `.env` and set your own values for:

- `ADMIN_USERNAME` — required, any non-empty value
- `ADMIN_PASSWORD` — required, any non-empty value
- `ADMIN_SESSION_SECRET` — required, at least 16 characters

Leave `BLOB_READ_WRITE_TOKEN` empty for local work. Then:

```powershell
npm install
npm run dev
```

Open **http://localhost:3001** for the public site. Use the **Website admin login** button, or open **http://localhost:3001/admin**, to reach Website Admin.

Local saves go to `.data/`. Restarting the dev server keeps those changes. Do not commit `.data` or `.env`.

## Production Build

```powershell
npm run build
npm run preview
```

The production bundle is output to `dist/`. `npm run preview` also serves the local content API on port 3001.

## Deploy on Vercel

`vercel.json` builds this Vite site, serves `/api/*` from the serverless functions, and sends every other website path to `index.html`.

1. In the Vercel project, open **Storage**, create a **Blob** store, and connect it to this project. Select the option that adds a read-write token to the connection.
2. In **Settings → Environment Variables**, set:
   - `VITE_SOFTWARE_URL`
   - `VITE_CALENDLY_URL`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET`
   - `BLOB_READ_WRITE_TOKEN` (usually added by the Blob connection)
3. Redeploy.

Until Blob and the admin variables are set, the public website still shows the default content. Admin sign-in and saving stay unavailable.

Use the live software URL when it is ready. Until then, leave `VITE_SOFTWARE_URL` unset only if the default `http://localhost:3000` is acceptable for that deployment.

## Uploads

The admin accepts JPEG, PNG, WebP, and GIF images up to 4 MB, and MP4, WebM, and MOV videos up to 100 MB. Other files are rejected. Links are limited to `http`, `https`, `mailto`, `tel`, and site paths.
