'use client'
import { useAdminSubscriptions } from './hooks/useAdminSubscriptions'

export default function AdminSubscriptionsPage() {
  const { subscriptions, isLoading, isError, params, setParams, pagination } = useAdminSubscriptions()

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="fw-600 m0">Subscriptions</h2>
        <select
          className="form-select"
          style={{ width: '160px' }}
          value={params.status}
          onChange={(e) => setParams({ ...params, status: e.target.value, page: 1 })}
        >
          <option value="">All statuses</option>
          <option value="active">active</option>
          <option value="cancelled">cancelled</option>
        </select>
      </div>

      {isLoading && <p className="text-center py-4">Loading…</p>}
      {isError && <p className="text-center py-4 text-danger">Failed to load subscriptions.</p>}

      {!isLoading && !isError && (
        <div className="bg-white rounded-3 shadow-sm overflow-auto">
          <table className="table table-hover m0">
            <thead className="table-light">
              <tr>
                <th>User</th>
                <th>Plan</th>
                <th>Tier</th>
                <th>Status</th>
                <th>Start</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-4">
                    No subscriptions.
                  </td>
                </tr>
              )}
              {subscriptions.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="fw-500">{s.user.name}</div>
                    <div className="fs-12 color-light-2">{s.user.email}</div>
                  </td>
                  <td>{s.pricingPlan.name}</td>
                  <td>
                    <span className="badge bg-secondary">{s.pricingPlan.tier}</span>
                  </td>
                  <td>{s.status}</td>
                  <td className="fs-12">{new Date(s.startDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="d-flex justify-content-end mt-3 gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={params.page <= 1}
            onClick={() => setParams({ ...params, page: params.page - 1 })}
          >
            Previous
          </button>
          <span className="align-self-center fs-14">
            Page {params.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={!pagination.hasNextPage}
            onClick={() => setParams({ ...params, page: params.page + 1 })}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
