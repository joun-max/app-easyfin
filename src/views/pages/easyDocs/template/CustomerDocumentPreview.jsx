'use client';

import dynamic from 'next/dynamic';

const CustomerDocumentPreviewViewer = dynamic(() => import('./CustomerDocumentPreviewViewer'), {
  ssr: false
});

export default function CustomerDocumentPreview() {
  return <CustomerDocumentPreviewViewer />;
}
