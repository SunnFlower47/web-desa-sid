'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import StateMessage from '@/components/ui/StateMessage';

export default function BeritaNotFound({ error }) {
  const router = useRouter();

  return (
    <div className="min-h-screen pt-48 pb-20 container mx-auto px-6 max-w-4xl">
      <StateMessage
        type="empty"
        title="Berita Tidak Ditemukan"
        message={error || 'Mungkin berita ini sudah dihapus atau link tidak valid.'}
        actionLabel="Kembali ke Daftar Berita"
        onAction={() => router.push('/info/berita')}
      />
    </div>
  );
}
