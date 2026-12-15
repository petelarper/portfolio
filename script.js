const gallery = document.querySelector('#gallery');
const count = document.querySelector('#photo-count');
const viewer = document.querySelector('.viewer');
const viewerImage = viewer.querySelector('img');
const viewerCaption = viewer.querySelector('p');

function showPhoto(photo) {
  const figure = document.createElement('figure');
  figure.className = 'photo';
  const button = document.createElement('button');
  button.className = 'photo-button';
  button.type = 'button';
  button.setAttribute('aria-label', `View ${photo.title || 'photo'}`);
  const image = document.createElement('img');
  image.src = photo.image;
  image.alt = photo.alt || photo.title || 'Portfolio photograph';
  image.loading = 'lazy';
  button.append(image);
  button.addEventListener('click', () => {
    viewerImage.src = photo.image;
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
    count.textContent = String(photos.length).padStart(2, '0');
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
