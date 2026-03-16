import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function setAueField(element, field) {
  if (!element) return;
  element.setAttribute('data-aue-prop', field);
  element.setAttribute('data-aue-type', 'text');
}

export default function decorate(block) {
  const rows = [...block.children];
  const imageRow = rows.find((row) => row.querySelector('picture'));
  const contentRow = rows.find((row) => row !== imageRow) || rows[0];
  const content = document.createElement('div');
  content.className = 'hero-content';
  moveInstrumentation(block, content);

  if (imageRow) {
    const picture = imageRow.querySelector('picture');
    const img = picture?.querySelector('img');
    if (img) {
      const optimized = createOptimizedPicture(img.src, img.alt, false, [
        { width: '750' },
        { width: '1200' },
        { width: '2000' },
      ]);
      const optimizedImg = optimized.querySelector('img');
      if (optimizedImg) {
        moveInstrumentation(img, optimizedImg);
        optimizedImg.setAttribute('data-aue-prop', 'image');
        optimizedImg.setAttribute('data-aue-type', 'media');
      }
      picture.replaceWith(optimized);
    }
  }

  if (contentRow) {
    while (contentRow.firstElementChild) {
      content.append(contentRow.firstElementChild);
    }
  }

  const links = [...content.querySelectorAll('a')].slice(0, 2);
  if (links.length) {
    const ctaGroup = document.createElement('div');
    ctaGroup.className = 'hero-ctas';
    ctaGroup.setAttribute('data-aue-prop', 'ctas');
    ctaGroup.setAttribute('data-aue-type', 'text');
    links.forEach((link, idx) => {
      link.classList.add('button');
      if (idx === 1) link.classList.add('secondary');
      ctaGroup.append(link.closest('p') || link);
    });
    content.append(ctaGroup);
  }

  const eyebrow = content.querySelector('p');
  if (eyebrow) eyebrow.classList.add('hero-eyebrow');
  setAueField(eyebrow, 'eyebrow');

  const title = content.querySelector('h1, h2, h3, h4, h5, h6');
  if (title && title.tagName !== 'H1') {
    const h1 = document.createElement('h1');
    h1.innerHTML = title.innerHTML;
    moveInstrumentation(title, h1);
    title.replaceWith(h1);
  }
  setAueField(content.querySelector('h1'), 'title');

  const copy = [...content.querySelectorAll('p')].find((p) => p !== eyebrow && !p.querySelector('a'));
  setAueField(copy, 'copy');

  block.replaceChildren(...(imageRow ? [imageRow] : []), content);
}
