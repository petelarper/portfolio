const gallery = document.querySelector('#gallery');
const viewer = document.querySelector('.viewer');
const viewerImage = viewer.querySelector('img');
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
    viewer.showModal();
  });
  figure.append(button);
  return figure;
}

fetch('content/photos.json')
  .then((response) => {
    if (!response.ok) throw new Error('Could not load photo collection');
    return response.json();
  })
  .then(({ photos = [] }) => {
    if (!photos.length) {
      const message = document.createElement('p');
      message.className = 'empty';
      message.textContent = 'No photos yet.';
      gallery.replaceChildren(message);
      return;
    }
    gallery.replaceChildren(...photos.map(showPhoto));
  })
  .catch(() => {
    const message = document.createElement('p');
    message.className = 'empty';
    message.textContent = 'Photos are unavailable.';
    gallery.replaceChildren(message);
  });

document.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) viewer.close();
});
document.querySelector('#year').textContent = new Date().getFullYear();
