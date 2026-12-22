# Z5META DEV Studio — deployment setup

The ZIP now includes a private publishing dashboard at `/dev.html`, a public blog at `/blog/`, and Vercel serverless API routes. The dashboard is not connected to GitHub until the environment variables below are configured.

## Important security note
Do not reuse a password that has been shared in a chat or used elsewhere. Choose a new, unique password. No password or GitHub token is included in this ZIP. Never add secrets to HTML, JavaScript, GitHub files, or screenshots.

## 1. GitHub token
Create a GitHub fine-grained personal access token for only the Z5META repository. Grant **Contents: Read and write**. Keep the token private.

## 2. Generate password hash and session secret
On your computer, with Node.js installed, run:

```bash
node scripts/generate-dev-secret.js "YOUR_NEW_UNIQUE_PASSWORD"
```

The script prints `DEV_PASSWORD_SCRYPT`, `DEV_SESSION_SECRET`, and a username placeholder. Do not commit the output or share it.

## 3. Add Vercel environment variables
In Vercel → your Z5META project → Settings → Environment Variables, add:

- `DEV_USERNAME` — your chosen private username
- `DEV_PASSWORD_SCRYPT` — the full salt:hash output from the script
- `DEV_SESSION_SECRET` — the random secret output from the script
- `GITHUB_TOKEN` — your fine-grained token
- `GITHUB_OWNER` — `yuptrex` (change if your repository owner differs)
- `GITHUB_REPO` — `Z5meta` (change if your repository name differs)
- `GITHUB_BRANCH` — your production branch, usually `main`

Apply these variables to Production (and Preview only if you need the dashboard there). Redeploy the project after adding them.

## 4. Deploy the ZIP contents
Extract the ZIP and upload/commit the contents of `Z5meta-main` to the root of the existing GitHub repository. Preserve the existing Vercel project settings and domain. Do not create a second nested `Z5meta-main` folder inside the repository root.

## 5. Use the dashboard
Open `https://z5meta.vercel.app/dev.html`, sign in, write a title, category, description, image alt text and article content, choose a JPG/PNG/WebP featured image plus up to 8 additional article images (combined maximum 2.8 MB per article), add a meaningful description for every image, then publish.

Publishing creates:
- `blog/<article-slug>.html` — individual crawlable article page
- `images/blog/<article-slug>.<extension>` and numbered image files — all uploaded images
- `blog-data/posts.json` — public blog listing data
- `sitemap.xml` — article and every uploaded image in the image sitemap

GitHub commits trigger Vercel deployment. The new page appears after deployment finishes.

## Content and SEO notes
- Write original, useful articles and use images you own or are allowed to publish.
- The featured image alt text should accurately describe the image.
- Google may discover and index pages/images, but publishing does not guarantee indexing or Google Images placement.
- The article editor supports plain text and headings: start a line with `## ` for a section heading or `### ` for a smaller heading. Separate paragraphs with blank lines.
- This initial version publishes new articles. It does not yet include edit/delete controls or draft scheduling.

## Security and operational notes
- The session cookie is HttpOnly, Secure, SameSite=Strict, and expires after eight hours.
- GitHub credentials are used only by server-side API routes.
- Keep the repository token scoped to this repository and revoke/rotate it if exposed.
- Do not share the admin URL credentials publicly. Consider enabling Vercel's additional deployment protection or rate limiting for the admin endpoint if available on your plan.

## Image discovery
Every uploaded image is placed in a normal HTML `<img src>` element on its public article page, receives descriptive alt text, and is included in the image sitemap. Keep article pages public and image files crawlable. This improves discovery but cannot guarantee Google Images indexing or appearance for the search `Z5META`.
