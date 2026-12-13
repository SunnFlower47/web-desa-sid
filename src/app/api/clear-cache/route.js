import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { verifyClearCacheToken } from '@/lib/security';

export async function POST(request) {
  // Fail-closed jika token tidak sengaja diberi prefiks publik
  if (process.env.NEXT_PUBLIC_CLEAR_CACHE_TOKEN) {
    return NextResponse.json(
      { success: false, message: 'Server configuration error' },
      { status: 500 }
    );
  }

  const providedToken =
    request.headers.get('x-clear-cache-token') ||
    request.headers.get('authorization');

  const check = verifyClearCacheToken(providedToken, process.env.CLEAR_CACHE_TOKEN);
  if (!check.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: check.status === 403 ? 'Endpoint disabled' : 'Unauthorized',
      },
      { status: check.status }
    );
  }

  try {
    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true, message: 'Cache cleared successfully!' });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to clear cache' },
      { status: 500 }
    );
  }
}
