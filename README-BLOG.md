# Blog setup (Firebase, free Spark plan)
1. console.firebase.google.com > create a project.
2. Build > Authentication > Get started > enable Email/Password. Users > Add user: devz5meta@z5meta.vercel.app with a long password. Then Settings > User actions: turn off sign-up.
3. Build > Firestore Database > Create database (production mode). Rules tab: paste firestore.rules, then Publish.
4. Project settings > General > add a Web app. Copy apiKey and projectId into js-firebase-config.js.
5. Upload all files to the GitHub repository root. Vercel redeploys.
6. Sign in at /dev/ with devz5meta. In Search Console submit sitemap.xml and blog-sitemap.xml.
