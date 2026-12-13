import React from 'react';
import { Calendar, User, ArrowRight } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import GlassCard from '@/components/ui/GlassCard';
import SectionTitle from '@/components/ui/SectionTitle';
import SafeHtml from '@/components/ui/SafeHtml';
import BeritaNotFound from '@/components/berita/BeritaNotFound';
import { getDesaSettings, serverFetchApi } from '@/lib/server-api';
import { sanitizeExternalHttpUrl } from '@/lib/html-sanitizer';

export const dynamic = 'force-dynamic';

function resolveBeritaImageUrl(path) {
  if (!path || typeof path !== 'string') {
    return 'https://images.unsplash.com/photo-1577017040065-650ee4d43339?auto=format&fit=crop&q=80';
  }
  const clean = path.trim();
  if (clean.startsWith('http://') || clean.startsWith('https://')) {
    if (
      clean.includes('api-vilage.sunnflower.site') ||
      clean.includes('localhost:8000') ||
      clean.includes('sistem-desa-cibatu.test')
    ) {
      const segments = clean.split('/storage/');
      if (segments.length > 1) {
        return `/api/storage/${segments[1]}`;
      }
    }
    return clean.startsWith('https://') ? clean : 'https://images.unsplash.com/photo-1577017040065-650ee4d43339?auto=format&fit=crop&q=80';
  }
  return `/api/storage/${clean.replace(/^\/+/, '')}`;
}

export default async function BeritaDetail({ params }) {
  const { slug } = await params;

  const [detailRes, eksternalRes, desaData] = await Promise.all([
    serverFetchApi(`berita/${encodeURIComponent(slug || '')}`),
    serverFetchApi('berita-eksternal', { limit: '4' }),
    getDesaSettings(),
  ]);

  const berita = detailRes?.success ? detailRes.data?.berita : null;
  const eksternal = eksternalRes?.success && Array.isArray(eksternalRes.data)
    ? eksternalRes.data
    : [];
  const namaDesaPendek = desaData?.nama_desa || 'Cibatu';

  if (!berita) {
    return <BeritaNotFound error="Berita tidak ditemukan." />;
  }

  return (
    <div className="min-h-screen pb-20 bg-slate-50">
      <PageHeader
        title={berita.judul}
        breadcrumbs={[
          { label: 'Informasi' },
          { label: 'Berita', href: '/info/berita' },
          { label: 'Detail' },
        ]}
        containerClassName="max-w-4xl px-6"
      />

      <div className="container mx-auto px-6 max-w-4xl">
        <div className="mb-10 flex flex-wrap items-center gap-4">
          <span className="px-3 py-1.5 bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded-lg shadow-sm">
            {berita.kategori || 'Berita'}
          </span>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Calendar size={12} />{' '}
            {new Date(berita.published_at || berita.created_at).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-white px-4 py-2 rounded-xl border border-slate-100 inline-flex shadow-sm">
            <User size={14} className="text-emerald-600" />
            <span>
              Oleh:{' '}
              <span className="font-bold text-slate-900">
                {berita.author?.name || `Admin Desa ${namaDesaPendek}`}
              </span>
            </span>
          </div>
        </div>

        {/* Gambar Utama */}
        <div className="w-full h-[400px] md:h-[500px] rounded-[2rem] overflow-hidden bg-slate-200 mb-12 shadow-2xl relative border-4 border-white">
          <img
            src={resolveBeritaImageUrl(berita.gambar)}
            alt={berita.judul}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
        </div>

        {/* Konten Berita (disanitasi sisi server dengan allowlist ketat sebelum render) */}
        <GlassCard className="mb-24" padding="p-8 md:p-16">
          <SafeHtml
            as="div"
            className="prose prose-lg md:prose-xl prose-slate max-w-none leading-relaxed"
            html={berita.konten}
          />
        </GlassCard>

        {/* Berita Nasional (Scraped) */}
        {eksternal.length > 0 && (
          <div className="mb-12">
            <SectionTitle
              title="Lintas Nusantara"
              subtitle="Berita Nasional Terkini dari Portal Resmi"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {eksternal.map((ext, idx) => (
                <a
                  href={sanitizeExternalHttpUrl(ext.link)}
                  target="_blank"
                  rel="noopener noreferrer"
                  key={idx}
                  className="block group"
                >
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col h-full hover:shadow-2xl hover:shadow-emerald-900/5 hover:-translate-y-1 transition-all">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="px-2 py-1 bg-blue-50 text-blue-700 text-[8px] font-black uppercase tracking-widest rounded-md border border-blue-100">
                        Nasional
                      </span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                        {ext.source}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-800 text-base leading-snug mb-3 group-hover:text-emerald-600 transition-colors line-clamp-2">
                      {ext.title}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-3 mb-6 flex-1 leading-relaxed">
                      {ext.description}
                    </p>
                    <div className="flex items-center gap-2 text-[9px] font-black text-emerald-600 uppercase tracking-widest group-hover:gap-4 transition-all">
                      Baca di {ext.source} <ArrowRight size={14} />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
