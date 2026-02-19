'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const adminNavLinks = [
  { href: '/admin', label: 'Dashboard', icon: 'bi-speedometer2' },
  { href: '/admin/properties', label: 'Properties', icon: 'bi-house' },
  { href: '/admin/users', label: 'Users', icon: 'bi-people' },
  { href: '/admin/categories', label: 'Categories', icon: 'bi-grid' },
  { href: '/admin/amenities', label: 'Amenities', icon: 'bi-stars' },
  { href: '/admin/blog', label: 'Blog', icon: 'bi-file-text' },
  { href: '/admin/reviews', label: 'Reviews', icon: 'bi-star' },
  { href: '/admin/schedules', label: 'Schedules', icon: 'bi-calendar' },
  { href: '/admin/subscriptions', label: 'Subscriptions', icon: 'bi-credit-card' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
    if (!token) {
      router.replace('/login')
      return
    }
    // Decode JWT to check role (without library)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      if (payload.role !== 'ADMIN') {
        router.replace('/')
        return
      }
    } catch {
      router.replace('/login')
      return
    }
    setChecked(true)
  }, [router])

  if (!checked) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <div className="bg-dark text-white d-flex flex-column" style={{ width: '240px', minHeight: '100vh', flexShrink: 0 }}>
        <div className="p-3 border-bottom border-secondary">
          <h5 className="text-white m0 fw-600">Admin Panel</h5>
        </div>
        <nav className="flex-fill p-2">
          {adminNavLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`d-flex align-items-center px-3 py-2 rounded text-decoration-none mb-1 ${
                pathname === link.href ? 'bg-primary text-white' : 'text-white-50'
              }`}
              style={{ transition: 'all 0.2s' }}
            >
              <i className={`bi ${link.icon} me-2`}></i>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-top border-secondary">
          <Link href="/dashboard" className="text-white-50 fs-14 text-decoration-none">
            <i className="bi bi-arrow-left me-1"></i> Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-fill p-4 bg-light" style={{ overflow: 'auto' }}>
        {children}
      </div>
    </div>
  )
}
