# Grayson Lindsey — Visual Portfolio

A minimalist, photo-focused portfolio for Grayson Lindsey in Charlottesville, Virginia. Built as a static site for GitHub Pages, with Sveltia CMS for editing the photo gallery.

## Add or remove photos

1. Visit `/admin/` on the published site and choose **Sign In Using Access Token**. You need a GitHub token with the permissions the sign-in screen asks for. The browser remembers it, so you only do this once per device. Only sign in on a device you trust.
2. Open **Photos**. Each photo shows a thumbnail and its description.
3. To add a photo, click **Add Photo**, drop in an image (or click **Browse**) and type a short description. New photos go to the top of the list. The photo at the top is shown large at the head of the page.
4. To reorder, drag a photo or use its arrows. To remove one, click its **×**.
5. Click **Save**. The site updates within a minute or two.

Photos are resized to at most 2200 px and saved as WebP before uploading, so full-size camera files are fine. iPhone HEIC photos are converted too. Uploaded files go into `images/web/`. Removing a photo from the list takes it off the site, but its file stays in the repository.

The admin page itself is a public URL. Only someone with write access to this repository can sign in and edit. Never add tokens to the repository or share them.

## Personalize

Update the short bio and contact details in `index.html`. The gallery list is stored in `content/photos.json`. `images/uploads/` holds the original full-size files of the first photos; the site doesn't use it.

The editor is [Sveltia CMS](https://sveltiacms.app/), configured in `admin/config.yml`. It commits to this repository's `main` branch.
