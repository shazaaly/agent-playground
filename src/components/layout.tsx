import Link from "next/link"
import { useRouter } from "next/router"

const links = [
  { href: "/", label: "🏠 الرئيسية" },
  { href: "/dashboard", label: "ℹ️ لوحة التحكم" },
  { href: "/settings", label: "⚙️ الإعدادات" },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  return (
    <div className="min-h-screen flex bg-gray-50 text-gray-800">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-700 text-white flex flex-col p-6 space-y-4">
        <h1 className="text-2xl font-bold mb-6">🎧 LiveKit Agent</h1>

        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`block px-4 py-2 rounded-lg transition ${
              router.pathname === link.href
                ? "bg-indigo-500"
                : "hover:bg-indigo-600"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </aside>

      {/* Main content */}
      <main className="flex-1 p-10">{children}</main>
    </div>
  )
}
