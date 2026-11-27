(() => {
  const bookingMessage = 'مرحبًا، أود الاستفسار عن حجز جلسة تصوير في جولف سيشن.';
  const whatsappUrl = `https://wa.me/201065234640?text=${encodeURIComponent(bookingMessage)}`;

  document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => {
    link.href = whatsappUrl;
  });

  const gallery = document.querySelector('#gallery');
  const galleryGrid = document.querySelector('#gallery-grid');

  if (!gallery || !galleryGrid) return;

  fetch('/gallery.json')
    .then((response) => (response.ok ? response.json() : []))
    .then((items) => {
      if (!Array.isArray(items) || items.length === 0) return;

      items.filter((item) => item && typeof item.src === 'string').forEach((item) => {
        const figure = document.createElement('figure');
        figure.className = 'gallery-item';

        const image = document.createElement('img');
        image.src = item.src;
        image.alt = typeof item.alt === 'string' ? item.alt : 'جلسة تصوير في جولف سيشن';
        image.loading = 'lazy';
        image.decoding = 'async';

        figure.appendChild(image);
        if (typeof item.caption === 'string' && item.caption.trim()) {
          const caption = document.createElement('figcaption');
          caption.textContent = item.caption;
          figure.appendChild(caption);
        }
        galleryGrid.appendChild(figure);
      });

      if (galleryGrid.childElementCount > 0) gallery.hidden = false;
    })
    .catch(() => {
      // The gallery stays hidden until real photos are supplied.
    });
})();
