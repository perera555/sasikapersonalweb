# Shasika Perera: Personal Website

Portfolio website built with Next.js 16 and Tailwind CSS 4. Pages: home, about, experience, skills, education, CV and contact.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Update the website

- **Text** (jobs, skills, certificates, contact details): edit `lib/content.ts`.
- **Travel photos and videos:** make a folder for each place in `public/travel` (for example `public/travel/Thailand`) and put `.jpg`, `.png`, `.webp`, `.mp4` or `.webm` files in it. The file name becomes the caption. iPhone `.heic` photos must be converted to `.jpg` first. Files must be under 100 MB; for longer videos, add the YouTube link in `lib/travel.ts`.
- **Photo:** replace `public/shasika-perera.jpg`.

## Deploy to Vercel

Import this GitHub repository at [vercel.com/new](https://vercel.com/new) and press **Deploy**. No settings are needed. After that, every push to `main` updates the site.

If you add your own domain, set the environment variable `SITE_URL` (for example `https://example.com`) so search engines and share previews use it.
