import { NextResponse, type NextRequest } from 'next/server'
import { legacyWebsiteDestination } from '@/lib/legacyWebsite'
import { blockStage1Request, isStage1Review } from '@/lib/preview/stage1Review'

export function proxy(request: NextRequest) {
  if (!isStage1Review()) {
    const destination = legacyWebsiteDestination(request.url)
    return destination ? NextResponse.redirect(destination, 308) : NextResponse.next()
  }
  if (request.nextUrl.pathname === '/') return NextResponse.redirect(new URL(process.env.VERCEL_GIT_COMMIT_REF === 'design/supplied-guide-reference' ? '/design-preview' : '/stage-1-review', request.url))
  const response = blockStage1Request(request.method, request.nextUrl.pathname)
    ? NextResponse.json({ error: 'This review preview cannot save data, sign in or send messages.' }, { status: 403 })
    : NextResponse.next()
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] }
