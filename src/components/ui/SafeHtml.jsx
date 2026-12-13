import React from 'react';
import { sanitizeBeritaHtml } from '@/lib/html-sanitizer';

export default function SafeHtml({ html, as: Component = 'div', className = '' }) {
  const clean = sanitizeBeritaHtml(html);

  return (
    <Component
      className={className}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}
