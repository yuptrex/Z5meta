# Z5META blog setup

## Settings
No environment variables to add. In Vercel, keep access to System Environment Variables turned on, and deploy from the GitHub repository.

At /dev/ sign in with your username, password and a GitHub fine-grained token (this repository only, Contents: read and write). The token stays in a secure cookie for 7 days. Keep the repository private.

## Deploy
1. Back up the repository, then upload the CONTENTS of Z5meta-main to its root, including vercel.json (no folders needed). Commit and push.
2. Create the token on GitHub (Settings > Developer settings), from the account connected to Vercel.
3. In Vercel use framework preset Other with no build command, then redeploy.
4. Open /dev/, sign in, publish a test post, wait for the deployment, then check /blog/ and /sitemap.xml.
5. In Google Search Console submit sitemap.xml.

After the first post, pull from GitHub before editing locally, so you do not overwrite blog files.
