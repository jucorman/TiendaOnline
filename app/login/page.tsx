import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { signInWithGoogle } from './actions'

export default async function LoginPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Si ya está logueado, lo mandamos directo al dashboard
  if (user) redirect('/dashboard')

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 w-full max-w-md text-center">

        {/* Logo / nombre del producto */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            Mi Ecommerce
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            Crea tu tienda online en minutos
          </p>
        </div>

        {/* Beneficios rápidos */}
        <ul className="text-left text-sm text-gray-600 space-y-2 mb-8">
          {[
            'Catálogo de productos con fotos',
            'Link para compartir en WhatsApp e Instagram',
            'Sin conocimientos técnicos',
          ].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="text-green-500 font-bold">✓</span>
              {item}
            </li>
          ))}
        </ul>

        {/* Botón Google */}
        <form action={signInWithGoogle}>
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 rounded-xl px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm"
          >
            <GoogleIcon />
            Continuar con Google
          </button>
        </form>

        <p className="text-xs text-gray-400 mt-6">
          Al continuar aceptas nuestros términos de servicio
        </p>
      </div>
    </main>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"/>
      <path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957C.347 6.175 0 7.55 0 9s.348 2.825.957 4.039l3.007-2.332z"/>
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.961L3.964 7.293C4.672 5.166 6.656 3.58 9 3.58z"/>
    </svg>
  )
}