// src/lib/server-api.js
import { headers } from 'next/headers';
import {
  getValidatedSigningKey,
  buildCanonicalQuery,
  hashBody,
  buildCanonicalString,
  calculateSignature,
  generateNonce,
} from '@/lib/security';

export function getTenantFromHost(host) {
  if (!host) return null;
  
  // Bersihkan port jika ada (misal localhost:3030 atau cibatu.sistem-desa-cibatu.test:3030)
  const hostname = host.split(':')[0];
  
  // Daftar central domain (sepenuhnya dibaca dari berkas .env)
  const centralDomains = (process.env.NEXT_PUBLIC_CENTRAL_DOMAINS || '')
    .split(',')
    .map(d => d.trim())
    .filter(Boolean);
  
  if (centralDomains.includes(hostname)) {
    return null;
  }
  
  const parts = hostname.split('.');
  if (parts.length >= 3) {
    const subdomain = parts[0];
    if (subdomain !== 'admin' && subdomain !== 'diskominfo' && subdomain !== 'www') {
      return subdomain;
    }
  }
  
  return null;
}

export async function getDesaSettings() {
  const baseUrl = process.env.INTERNAL_API_URL || 'http://sistem-desa-cibatu.test';
  
  // Deteksi tenant dari Host header di server context
  let tenantId = null;
  try {
    const headersList = await headers();
    const host = headersList.get('host') || '';
    tenantId = getTenantFromHost(host);
  } catch (error) {
    // Diluar request context (misal saat build static / prerender)
    console.warn('[Server-API] Gagal membaca host header:', error.message);
  }

  // Gunakan fallback jika tidak terdeteksi (misal localhost development)
  tenantId = tenantId || process.env.NEXT_PUBLIC_DEFAULT_TENANT || 'cibatu';
  
  try {
    const res = await fetch(`${baseUrl}/api/v1/public-statistics/info-desa`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'X-Tenant': tenantId,
      },
      // Cache data selama 1 jam di environment production untuk performa SaaS.
      // Di lokal bisa lebih sering (misal 60 detik)
      next: { revalidate: 60 } 
    });

    if (!res.ok) {
      console.error(`Failed to fetch desa settings for tenant ${tenantId}. Status: ${res.status}`);
      if (res.status === 403) {
        try {
          const errJson = await res.json();
          if (errJson.error === 'TENANT_INACTIVE') {
            return {
              is_inactive: true,
              diskominfo_hotline: errJson.diskominfo_hotline,
              diskominfo_email: errJson.diskominfo_email
            };
          }
        } catch (e) {
          // ignore
        }
      }
      return null;
    }

    const json = await res.json();
    return json.data || null;
  } catch (error) {
    console.error(`Error fetching desa settings for tenant ${tenantId}:`, error.message);
    return null;
  }
}

export async function serverFetchApi(apiPath, query = {}) {
  const baseUrl = (process.env.INTERNAL_API_URL || 'http://sistem-desa-cibatu.test').replace(/\/$/, '');
  const cleanPath = String(apiPath || '').replace(/^\/+/, '');
  const searchParams = new URLSearchParams(query);
  const queryString = searchParams.toString();

  let tenantId = null;
  try {
    const headersList = await headers();
    const host = headersList.get('host') || '';
    tenantId = getTenantFromHost(host);
  } catch {
    // Non-request context fallback
  }
  tenantId = tenantId || process.env.NEXT_PUBLIC_DEFAULT_TENANT || 'cibatu';

  const { key: signingKey, keyId, error: keyError } = getValidatedSigningKey();
  const useProxyV2 = Boolean(signingKey && !keyError);

  const targetPath = useProxyV2
    ? `/api/proxy/v1/${cleanPath}`
    : `/api/v1/${cleanPath}`;

  const requestHeaders = {
    'Accept': 'application/json',
    'X-Tenant': tenantId,
  };

  if (useProxyV2) {
    const timestamp = Math.floor(Date.now() / 1000);
    const nonce = generateNonce();
    const bodySha256 = hashBody('');
    const canonicalQuery = buildCanonicalQuery(searchParams);
    const canonicalString = buildCanonicalString(
      'GET',
      targetPath,
      canonicalQuery,
      timestamp,
      nonce,
      '127.0.0.1',
      bodySha256,
      'raw'
    );
    const signature = calculateSignature(canonicalString, signingKey);

    Object.assign(requestHeaders, {
      'User-Agent': 'Cibatu-Next-SSR/2.0',
      'X-Key-Id': keyId,
      'X-Timestamp': String(timestamp),
      'X-Nonce': nonce,
      'X-Client-Ip': '127.0.0.1',
      'X-Content-Sha256': bodySha256,
      'X-Body-Mode': 'raw',
      'X-Signature': signature,
    });
  }

  try {
    const url = `${baseUrl}${targetPath}${queryString ? `?${queryString}` : ''}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: requestHeaders,
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return null;
    }

    return await res.json();
  } catch (error) {
    console.error(`[Server-API] Gagal mengambil ${cleanPath}:`, error.message);
    return null;
  }
}

