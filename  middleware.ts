import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Si intenta entrar al dashboard sin sesión → login
  if (!user && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Si ya tiene sesión y va al login → dashboard
  if (user && request.nextUrl.pathname === '/login') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
}
```

---

## Cómo se ve la estructura hasta ahora
```
mi-ecommerce/
├── app/
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts       ← maneja el callback de Google
│   ├── login/
│   │   ├── page.tsx           ← página de login
│   │   └── actions.ts         ← lógica del servidor
│   └── layout.tsx
├── lib/
│   └── supabase/
│       ├── client.ts
│       └── server.ts
├── middleware.ts               ← protege rutas privadas
└── .env.local