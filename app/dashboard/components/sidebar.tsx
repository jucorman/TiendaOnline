'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navigation = [
  { name: 'Inicio', href: '/dashboard', icon: HomeIcon },
  { name: 'Productos', href: '/dashboard/productos', icon: BoxIcon },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex w-64 flex-shrink-0 border-r border-gray-200 bg-white flex-col min-h-[calc(100vh-65px)]">
      <nav className="flex-1 space-y-2 p-4 mt-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon
                className={`flex-shrink-0 -ml-1 mr-3 h-5 w-5 ${
                  isActive ? 'text-blue-700' : 'text-gray-400 group-hover:text-gray-500'
                }`}
                aria-hidden="true"
              />
              {item.name}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

function HomeIcon(props: any) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
  )
}


function BoxIcon(props: any) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 8.25-5.25 2.75M21 8.25-2.25-2.25V15M21 8.25l-8.5 4.5m-8.5-4.5L9.25 11M3 8.25l5.25-2.75M3 8.25 5.25 2.25V15M3 8.25l8.5 4.5M11.5 12.75l-5.25-2.75M11.5 12.75v8.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 8.25-8.5-4.5-8.5 4.5L12 12.75l9-4.5Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.75v8.5" />
    </svg>
  )
}

