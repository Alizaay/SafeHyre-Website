# SafeHyre Website (Standalone Landing Page)

Standalone marketing and landing website for **SafeHyre**, separated from the main SafeHyre software repository so it can be developed, hosted, and deployed independently while linking directly to the SafeHyre application.

## Folder Structure

```text
safehyre website/
├── public/
│   └── brand/
│       └── safehyre-logo.png
├── src/
│   ├── components/
│   │   └── BrandMark.jsx
│   ├── config/
│   │   └── software.js        # Centralised SafeHyre software URL & route links
│   ├── App.jsx                # Complete landing page sections
│   ├── index.css              # SafeHyre brand tokens, Tailwind & utility styles
│   └── main.jsx
├── .env                       # Local software URL (defaults to http://localhost:3000)
├── .env.example               # Template for local / production configuration
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js             # Configured to run on port 3001
```

## Pages on this website

This site explains the software. Organisation login and registration are not included.

- `/` — Home
- `/software` — What SafeHyre is, part by part
- `/how-it-works` — Invitation to Ready to Hire and training
- `/roles` — Company admin, HR, applicant, employee
- `/sectors` — What is ready now, and what uses the same workspace
- `/team` — Who looks after the software
- `/blog` — Explanations of the records SafeHyre keeps
- `/testimonials` — Example situations, labelled as examples
- `/faq` — Direct answers
- `/contact` — Demo, sales, and support

## Linking to the SafeHyre Software

Organisation login and registration are not on this marketing site. They belong to the separate SafeHyre admin dashboard, which will be connected later.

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

## Run Locally

```powershell
cd "C:\Users\DELL\OneDrive\Desktop\Safehyre\safehyre website"
npm install
npm run dev
```

Then open **http://localhost:3001** in your browser.

## Production Build

```powershell
npm run build
npm run preview
```

The production bundle is output to `dist/` and can be deployed to any static host (Vercel, Netlify, Cloudflare Pages, Nginx, etc.).

## Deploy on Vercel

`vercel.json` builds this Vite site and sends every website path, such as `/team` and `/blog/what-safehyre-is`, to `index.html`.

In the Vercel project, set:

```env
VITE_SOFTWARE_URL=https://app.safehyre.co.uk
VITE_CALENDLY_URL=https://calendly.com/safehyre
```

Use the live software URL when it is ready. Until then, leave `VITE_SOFTWARE_URL` unset only if the default `http://localhost:3000` is acceptable for that deployment.
