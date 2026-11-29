(() => {
  const bookingMessage = 'مرحبًا، أود الاستفسار عن حجز جلسة تصوير في جولف سيشن.';
  const whatsappUrl = `https://wa.me/201065234640?text=${encodeURIComponent(bookingMessage)}`;

  document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => {
    link.href = whatsappUrl;
  });

  document.querySelectorAll('.site-menu').forEach((menu) => {
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) menu.open = false;
    });
    document.addEventListener('click', (event) => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') menu.open = false;
    });
  });

  const galleryGrid = document.querySelector('#gallery-grid');
  if (!galleryGrid) return;

  const dialog = document.querySelector('#photo-viewer');
  const viewerImage = document.querySelector('#viewer-image');
  const viewerCaption = document.querySelector('#viewer-caption');
  const viewerCount = document.querySelector('#viewer-count');
  const photos = [];
  let activeIndex = 0;

  const showPhoto = (index) => {
    activeIndex = (index + photos.length) % photos.length;
    const photo = photos[activeIndex];
    viewerImage.src = photo.src;
    viewerImage.alt = photo.alt;
    viewerCaption.textContent = photo.caption;
    viewerCount.textContent = `${activeIndex + 1} / ${photos.length}`;
  };

  fetch('/gallery.json')
    .then((response) => (response.ok ? response.json() : []))
    .then((items) => {
      if (!Array.isArray(items)) return;

      items.filter((item) => item && typeof item.src === 'string').forEach((item, index) => {
        const photo = {
          src: item.src,
          thumbnail: typeof item.thumbnail === 'string' ? item.thumbnail : item.src,
          srcset: typeof item.srcset === 'string' ? item.srcset : '',
          alt: typeof item.alt === 'string' ? item.alt : 'جلسة تصوير توضيحية في جولف سيشن',
          caption: typeof item.caption === 'string' ? item.caption : '',
        };
        photos.push(photo);

        const button = document.createElement('button');
        button.className = 'gallery-item';
        button.type = 'button';
        button.setAttribute('aria-label', `عرض الصورة ${index + 1}: ${photo.alt}`);

        const image = document.createElement('img');
        image.src = photo.thumbnail;
        if (photo.srcset) image.srcset = photo.srcset;
        image.sizes = '(max-width: 560px) calc((100vw - 2.9rem) / 2), (max-width: 760px) calc((560px - .65rem) / 2), (max-width: 1160px) calc((100vw - 4.5rem) / 3), 360px';
        image.alt = photo.alt;
        image.width = 800;
        image.height = 600;
        image.loading = index < 2 ? 'eager' : 'lazy';
        image.fetchPriority = index < 2 ? 'high' : 'low';
        image.decoding = 'async';
        button.appendChild(image);

        if (photo.caption) {
          const caption = document.createElement('span');
          caption.className = 'gallery-caption';
          caption.textContent = photo.caption;
          button.appendChild(caption);
        }

        button.addEventListener('click', () => {
          showPhoto(index);
          if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
        });
        galleryGrid.appendChild(button);
      });
    })
    .catch(() => {
      // The page remains usable; image cards appear when gallery data is available.
    });

  if (!dialog) return;
  dialog.querySelector('.viewer-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.viewer-prev').addEventListener('click', () => showPhoto(activeIndex - 1));
  dialog.querySelector('.viewer-next').addEventListener('click', () => showPhoto(activeIndex + 1));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  let touchStartX = null;
  dialog.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });
  dialog.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 48) showPhoto(activeIndex + (delta > 0 ? -1 : 1));
    touchStartX = null;
  }, { passive: true });
})();
