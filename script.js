const featured = document.querySelector('#featured');
const gallery = document.querySelector('#gallery');
const header = document.querySelector('.site-header');
const viewer = document.querySelector('.viewer');
const viewerImage = viewer.querySelector('.viewer-image');
const viewerCount = viewer.querySelector('.viewer-count');
const viewerAlt = viewer.querySelector('.viewer-alt');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const scriptUrl = document.querySelector('script[src$="script.js"]').src;
const siteRoot = new URL('./', scriptUrl);
const ROW = 1; // must match grid-auto-rows in style.css
let photos = [];
let current = 0;

function resolvePhotoPath(path) {
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  // Gallery entries created by the CMS start with /, but GitHub project pages
  // live under /portfolio/. Resolve them from the site root instead of domain root.
  return new URL(String(path).replace(/^\/+/, ''), siteRoot).href;
}

// The gallery grid uses small copies made by .github/workflows/thumbnails.yml.
function thumbnailPath(path) {
  const match = String(path).match(/^\/*images\/web\/([^/]+)\.[a-z]+$/i);
  return match ? resolvePhotoPath(`images/thumb/${match[1]}.webp`) : null;
}

function showMessage(text) {
  const message = document.createElement('p');
  message.className = 'empty';
  message.textContent = text;
  gallery.replaceChildren(message);
}

// Masonry in reading order: each photo spans grid rows in proportion to its height.
function sizeItem(figure) {
  const image = figure.querySelector('img');
  const ratio = image?.naturalWidth ? image.naturalHeight / image.naturalWidth : 1.25;
  const gap = parseFloat(getComputedStyle(gallery).columnGap) || 0;
  const height = figure.offsetWidth * ratio;
  figure.style.setProperty('--span', Math.ceil((height + gap) / ROW));
}

const revealer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    revealer.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -8% 0px' });

function createPhoto(photo, index) {
  const figure = document.createElement('figure');
  figure.className = 'photo reveal';
  const button = document.createElement('button');
  button.className = 'photo-button';
  button.type = 'button';
  button.setAttribute('aria-label', `View ${photo.alt || 'photo'}`);
  const image = document.createElement('img');
  const full = resolvePhotoPath(photo.image);
  const thumbnail = index > 0 ? thumbnailPath(photo.image) : null;
  image.src = thumbnail || full;
  image.alt = photo.alt || 'Portfolio photograph';
  image.loading = index === 0 ? 'eager' : 'lazy';
  image.decoding = 'async';
  image.addEventListener('load', () => {
    photo.loadedSrc = image.currentSrc;
    figure.classList.add('is-loaded');
    if (figure.parentElement === gallery) sizeItem(figure);
  }, { once: true });
  image.addEventListener('error', () => {
    // A photo added moments ago may not have a thumbnail yet: use the full size.
    if (image.src !== full) {
      image.src = full;
      return;
    }
    figure.classList.add('is-loaded');
    button.replaceChildren(Object.assign(document.createElement('span'), {
      className: 'image-missing',
      textContent: 'Photo unavailable',
    }));
  });
  button.append(image);
  button.addEventListener('click', () => openViewer(index, image));
  figure.append(button);
  return figure;
}

function render() {
  if (!photos.length) {
    showMessage('No photos yet.');
    return;
  }
  document.querySelector('#photo-count').textContent = `${photos.length} ${photos.length === 1 ? 'photograph' : 'photographs'}`;
  const [first, ...rest] = photos.map(createPhoto);
  featured.replaceChildren(first);
  gallery.replaceChildren(...rest);
  const columns = getComputedStyle(gallery).getPropertyValue('--cols').trim() || 3;
  rest.forEach((figure, i) => {
    figure.style.setProperty('--delay', `${(i % Number(columns)) * 90}ms`);
    sizeItem(figure);
  });
  [first, ...rest].forEach((figure) => revealer.observe(figure));
  new ResizeObserver(() => rest.forEach(sizeItem)).observe(gallery);
}

fetch('content/photos.json')
  .then((response) => {
    if (!response.ok) throw new Error('Could not load photo collection');
    return response.json();
  })
  .then((data) => {
    photos = data.photos || [];
    render();
  })
  .catch(() => showMessage('Photos are unavailable.'));

// Viewer
function showCurrent(direction = 0) {
  const photo = photos[current];
  const full = resolvePhotoPath(photo.image);
  // Show the copy already on screen straight away, then swap in the full size.
  viewerImage.src = photo.loadedSrc || full;
  if (viewerImage.src !== full) {
    const preload = new Image();
    preload.onload = () => { if (photos[current] === photo) viewerImage.src = full; };
    preload.src = full;
  }
  viewerImage.alt = photo.alt || 'Portfolio photograph';
  viewerAlt.textContent = photo.alt || '';
  viewerCount.textContent = `${current + 1} / ${photos.length}`;
  if (direction && !reduceMotion.matches) {
    viewerImage.animate(
      [{ opacity: 0, transform: `translateX(${direction * 40}px)` }, { opacity: 1, transform: 'none' }],
      { duration: 450, easing: 'cubic-bezier(.2, .7, .1, 1)' },
    );
  }
}

function openViewer(index, fromImage) {
  current = index;
  viewer.classList.toggle('is-single', photos.length < 2);
  showCurrent();
  viewer.showModal();
  document.documentElement.classList.add('viewer-open');
  if (reduceMotion.matches || !fromImage.complete) return;
  const from = fromImage.getBoundingClientRect();
  viewerImage.decode().catch(() => {}).then(() => {
    const to = viewerImage.getBoundingClientRect();
    if (!to.width || !to.height) return;
    // Grow the photo out of its thumbnail.
    viewerImage.animate([
      { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
      { transform: 'none' },
    ], { duration: 600, easing: 'cubic-bezier(.2, .7, .1, 1)' });
  });
}

function step(direction) {
  if (photos.length < 2) return;
  current = (current + direction + photos.length) % photos.length;
  showCurrent(direction);
}

function closeViewer() {
  if (reduceMotion.matches) {
    viewer.close();
    return;
  }
  viewer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease' }).finished
    .then(() => viewer.close());
}

viewer.addEventListener('close', () => document.documentElement.classList.remove('viewer-open'));
viewer.querySelector('.viewer-close').addEventListener('click', closeViewer);
viewer.querySelector('.viewer-prev').addEventListener('click', () => step(-1));
viewer.querySelector('.viewer-next').addEventListener('click', () => step(1));
let swiped = false;
viewer.addEventListener('click', (event) => {
  if (swiped) { swiped = false; return; }
  if (event.target === viewer || event.target.classList.contains('viewer-stage')) closeViewer();
});
viewer.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') step(-1);
  if (event.key === 'ArrowRight') step(1);
});

let swipeStart = null;
viewer.addEventListener('pointerdown', (event) => { swipeStart = event.clientX; });
viewer.addEventListener('pointerup', (event) => {
  if (swipeStart === null) return;
  const distance = event.clientX - swipeStart;
  swipeStart = null;
  swiped = Math.abs(distance) > 50;
  if (swiped) step(distance < 0 ? 1 : -1);
});

// Header: add a backdrop once the page has scrolled.
const updateHeader = () => header.classList.toggle('is-scrolled', scrollY > 24);
addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

document.querySelector('#year').textContent = new Date().getFullYear();
