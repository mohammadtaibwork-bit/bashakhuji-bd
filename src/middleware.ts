import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const globalRateLimit = new Map<string, { count: number; resetTime: number }>();

export function middleware(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();

  if (request.nextUrl.pathname.startsWith('/api/')) {
    const record = globalRateLimit.get(ip);
    if (!record || now > record.resetTime) {
      globalRateLimit.set(ip, { count: 1, resetTime: now + 60_000 });
    } else {
      record.count++;
      if (record.count > 120) {
        return NextResponse.json(
          { error: 'অতিরিক্ত রিকোয়েস্ট পাঠানো হয়েছে। ১ মিনিট পর চেষ্টা করুন।' },
          { status: 429 }
        );
      }
    }
  }

  const response = NextResponse.next();
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
