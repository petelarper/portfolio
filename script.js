const filters = document.querySelectorAll('.filter');
const pieces = document.querySelectorAll('.piece');
const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');
const lightboxCaption = lightbox.querySelector('.lightbox-caption');

filters.forEach((filter) => {
  filter.addEventListener('click', () => {
    filters.forEach((item) => item.classList.toggle('active', item === filter));
    const category = filter.dataset.filter;
    pieces.forEach((piece) => {
      piece.hidden = category !== 'all' && piece.dataset.category !== category;
    });
  });
});

pieces.forEach((piece) => {
  piece.addEventListener('click', () => {
    lightboxImage.src = piece.dataset.image;
    lightboxImage.alt = piece.dataset.title;
    lightboxCaption.textContent = `${piece.dataset.title} · ${piece.dataset.year}`;
    lightbox.showModal();
  });
});

document.querySelector('.close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});
document.querySelector('#year').textContent = new Date().getFullYear();
