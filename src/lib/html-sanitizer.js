import sanitizeHtml from 'sanitize-html';

const ALLOWED_TAGS = [
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's',
  'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote',
  'a', 'img', 'figure', 'figcaption',
];

const ALLOWED_IMG_RELATIVE_PREFIXES = ['/storage/', '/api/storage/'];

function normalizeUrlForCheck(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  return rawUrl.replace(/[\u0000-\u0020\u007F-\u009F]+/g, '').trim();
}

export function isAllowedImgSrc(src) {
  const clean = normalizeUrlForCheck(src);
  if (!clean || clean.startsWith('//')) return false;

  if (/^https:\/\//i.test(clean)) {
    return true;
  }

  return ALLOWED_IMG_RELATIVE_PREFIXES.some((prefix) => clean.startsWith(prefix)) && !clean.includes('..');
}

export function sanitizeExternalHttpUrl(url) {
  const clean = normalizeUrlForCheck(url);
  if (/^https?:\/\//i.test(clean)) {
    return url.trim();
  }
  return '#';
}

export function sanitizeBeritaHtml(dirtyHtml) {
  if (!dirtyHtml || typeof dirtyHtml !== 'string') {
    return '';
  }

  return sanitizeHtml(dirtyHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ['href', 'rel', 'target', 'title'],
      img: ['src', 'alt', 'title'],
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    allowedSchemesByTag: {
      a: ['https', 'http', 'mailto'],
      img: ['https'],
    },
    allowProtocolRelative: false,
    disallowedTagsMode: 'discard',
    nonTextTags: [
      'script', 'style', 'textarea', 'option', 'noscript',
      'iframe', 'object', 'embed', 'svg', 'form', 'math', 'mtext',
    ],
    transformTags: {
      a: (tagName, attribs) => {
        const nextAttribs = { ...attribs, rel: 'noopener noreferrer' };
        if (nextAttribs.href) {
          const cleanHref = normalizeUrlForCheck(nextAttribs.href);
          const allowedHref =
            /^(https?:\/\/|mailto:|\/[^/]|#)/i.test(cleanHref) &&
            !cleanHref.startsWith('//');
          if (!allowedHref) {
            delete nextAttribs.href;
          }
        }
        return { tagName: 'a', attribs: nextAttribs };
      },
      img: (tagName, attribs) => {
        if (!isAllowedImgSrc(attribs.src)) {
          return { tagName: 'img', attribs: {} };
        }
        return {
          tagName: 'img',
          attribs: {
            src: attribs.src.trim(),
            ...(attribs.alt !== undefined ? { alt: attribs.alt } : {}),
            ...(attribs.title !== undefined ? { title: attribs.title } : {}),
          },
        };
      },
    },
    exclusiveFilter: (frame) => {
      if (frame.tag === 'img' && !isAllowedImgSrc(frame.attribs?.src)) {
        return true;
      }
      return false;
    },
  });
}

export function serializeSafeJsonLd(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
