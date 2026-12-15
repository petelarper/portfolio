const gallery = document.querySelector('#gallery');
const count = document.querySelector('#photo-count');
const viewer = document.querySelector('.viewer');
const viewerImage = viewer.querySelector('img');
const viewerCaption = viewer.querySelector('p');
const scriptUrl = document.querySelector('script[src$="script.js"]').src;
const siteRoot = new URL('./', scriptUrl);

function resolvePhotoPath(path) {
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  // Gallery entries created by the CMS start with /, but GitHub project pages
  // live under /portfolio/. Resolve them from the site root instead of domain root.
  return new URL(String(path).replace(/^\/+/, ''), siteRoot).href;
}

function showPhoto(photo) {
  const figure = document.createElement('figure');
  figure.className = 'photo';
  const button = document.createElement('button');
  button.className = 'photo-button';
  button.type = 'button';
  button.setAttribute('aria-label', `View ${photo.title || 'photo'}`);
  const image = document.createElement('img');
  image.src = resolvePhotoPath(photo.image);
  image.alt = photo.alt || photo.title || 'Portfolio photograph';
  image.loading = 'lazy';
  image.addEventListener('error', () => {
    button.replaceChildren(Object.assign(document.createElement('span'), {
      className: 'image-missing',
      textContent: 'Photo unavailable',
    }));
  }, { once: true });
  button.append(image);
  button.addEventListener('click', () => {
    viewerImage.src = resolvePhotoPath(photo.image);
    viewerImage.alt = image.alt;
    viewerCaption.textContent = [photo.title, photo.year, photo.caption].filter(Boolean).join(' · ');
    viewer.showModal();
  });
  figure.append(button);
  if (photo.title || photo.year) {
    const caption = document.createElement('figcaption');
    caption.className = 'photo-caption';
    const title = document.createElement('strong');
    title.textContent = photo.title || '';
    const year = document.createElement('span');
    year.textContent = photo.year || '';
    caption.append(title, year);
    figure.append(caption);
  }
  return figure;
}

fetch('content/photos.json')
  .then((response) => {
    if (!response.ok) throw new Error('Could not load photo collection');
    return response.json();
  })
  .then(({ photos = [] }) => {
    count.textContent = `${photos.length} ${photos.length === 1 ? 'photo' : 'photos'}`;
    if (!photos.length) {
      const message = document.createElement('p');
      message.className = 'empty';
      message.textContent = 'The collection is taking shape. Check back soon.';
      gallery.replaceChildren(message);
      return;
    }
    gallery.replaceChildren(...photos.map(showPhoto));
  })
  .catch(() => {
    count.textContent = '—';
    const message = document.createElement('p');
    message.className = 'empty';
    message.textContent = 'The photo collection could not load just now.';
    gallery.replaceChildren(message);
  });

document.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) viewer.close();
});
document.querySelector('#year').textContent = new Date().getFullYear();
