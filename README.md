# Shasika Perera: Personal Website

Portfolio website built with Next.js 16 and Tailwind CSS 4. Pages: home, about, experience, skills, education, travel, blog, CV and contact.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Update the website

Open `/admin` on the website and sign in with the PIN. There you can edit all the text, change the main photo, add travel photos and videos, write blog posts, and change the PIN.

## Settings

Set these on Vercel (Settings → Environment Variables), or in `.env.local` on your computer. Never put the values in GitHub.

- `ADMIN_PIN`: the starting PIN. Forgot the PIN? Set a different value here and redeploy; it replaces the PIN chosen in the admin.
- `SESSION_SECRET`: at least 32 random characters.
- `BLOB_READ_WRITE_TOKEN`: added by Vercel when a public Blob store is connected. It keeps the saved text, photos and videos. Without it (on your computer), text is saved in `content/` and uploads are off.

After 10 wrong PINs in one day, login is blocked until the next day (UTC).

## Deploy to Vercel

Every push to `main` updates the site.

If you add your own domain, set the environment variable `SITE_URL` (for example `https://example.com`) so search engines and share previews use it.
