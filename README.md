# Grayson Lindsey — Visual Portfolio

A minimalist, photo-focused portfolio for Grayson Lindsey in Charlottesville, Virginia. Built as a static site for GitHub Pages, with Sveltia CMS for editing the photo gallery.

## Add or remove photos

1. Visit `/admin/` on the published site.
2. Choose **Sign in with Token** and create a GitHub token with the permissions the login prompt requests. The token is stored in that browser’s local storage; only sign in on a device you trust, and sign out when you are done.
3. Open **Photo portfolio → Photo collection**. Add photos, upload image files, reorder entries, or remove entries from the list. Add alt text so screen reader users know what each image shows.
4. Save and publish. The CMS commits the updates to this repository; GitHub Pages republishes the site automatically.

Removing an entry takes its photo off the public gallery. The uploaded image file remains in the repository until it is deleted separately from the `images/uploads/` folder.

The admin page itself is a public URL. GitHub token authentication restricts editing to someone with write access to this repository. Do not add tokens to the repository or share them.

## Personalize

Update the short bio and contact details in `index.html`. The photo gallery is stored in `content/photos.json`; new admin uploads go in `images/uploads/`. Current display copies are in `images/web/`. The gallery uses each image's natural dimensions, so portrait and landscape photos retain their original proportions.

Sveltia CMS uses the GitHub backend and this repository’s `main` branch. Its GitHub backend requires repository write access. See the [Sveltia CMS GitHub backend guide](https://sveltiacms.app/docs/backends/github).
