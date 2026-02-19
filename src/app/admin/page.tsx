'use client'
import { useAdminStats } from './hooks/useAdminStats'

export default function AdminDashboardPage() {
  const { stats, isLoading } = useAdminStats()

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers, icon: 'bi-people', color: 'primary' },
    { label: 'Total Properties', value: stats?.totalProperties, icon: 'bi-house', color: 'success' },
    { label: 'Total Agencies', value: stats?.totalAgencies, icon: 'bi-building', color: 'info' },
    { label: 'New Users (Month)', value: stats?.newUsersThisMonth, icon: 'bi-person-plus', color: 'warning' },
    { label: 'Total Schedules', value: stats?.totalSchedules, icon: 'bi-calendar-check', color: 'danger' },
    { label: 'Active Subscriptions', value: stats?.totalSubscriptions, icon: 'bi-credit-card', color: 'secondary' },
  ]

  return (
    <div>
      <h2 className="fw-600 mb-4">Admin Dashboard</h2>
      <div className="row g-3">
        {cards.map((card, i) => (
          <div key={i} className="col-lg-4 col-md-6">
            <div className="bg-white rounded-3 p-4 d-flex align-items-center shadow-sm">
              <div className={`rounded-circle bg-${card.color} bg-opacity-10 d-flex align-items-center justify-content-center me-3`} style={{ width: '56px', height: '56px', flexShrink: 0 }}>
                <i className={`bi ${card.icon} text-${card.color} fs-20`}></i>
              </div>
              <div>
                <div className="fs-14 color-light-2">{card.label}</div>
                <div className="fs-28 fw-600 color-dark">
                  {isLoading ? '—' : (card.value ?? 0).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
