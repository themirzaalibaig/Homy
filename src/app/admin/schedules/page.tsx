'use client'
import { useAdminSchedules } from './hooks/useAdminSchedules'

export default function AdminSchedulesPage() {
  const { schedules, isLoading, isError, pagination, params, setParams } = useAdminSchedules()

  return (
    <div>
      <h2 className="fw-600 mb-4">Viewing Schedules</h2>

      <div className="bg-white rounded-3 shadow-sm p-3 mb-4 d-flex gap-3 flex-wrap align-items-end">
        <div>
          <label className="form-label fs-13 mb-1">Filter by Date</label>
          <input
            type="date"
            className="form-control form-control-sm"
            value={params.date}
            onChange={(e) => setParams({ ...params, date: e.target.value, page: 1 })}
            style={{ width: '160px' }}
          />
        </div>
        <div>
          <label className="form-label fs-13 mb-1">Property ID</label>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Filter by property ID"
            value={params.propertyId}
            onChange={(e) => setParams({ ...params, propertyId: e.target.value, page: 1 })}
            style={{ width: '200px' }}
          />
        </div>
        {(params.date || params.propertyId) && (
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={() => setParams({ ...params, date: '', propertyId: '', page: 1 })}
          >
            Clear Filters
          </button>
        )}
      </div>

      {isLoading && <p className="text-center py-4">Loading...</p>}
      {isError && <p className="text-center py-4 text-danger">Failed to load schedules.</p>}

      {!isLoading && !isError && (
        <div className="bg-white rounded-3 shadow-sm overflow-hidden">
          <table className="table table-hover m0">
            <thead className="table-light">
              <tr>
                <th>Property</th>
                <th>Visitor</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Date</th>
                <th>Time</th>
                <th>Message</th>
              </tr>
            </thead>
            <tbody>
              {schedules.length === 0 && (
                <tr><td colSpan={7} className="text-center py-4">No schedules found.</td></tr>
              )}
              {schedules.map((schedule) => (
                <tr key={schedule.id}>
                  <td className="fw-500 fs-14">{schedule.property.title}</td>
                  <td className="fs-14">{schedule.name}</td>
                  <td className="fs-13 color-light-2">{schedule.email}</td>
                  <td className="fs-13">{schedule.phone ?? '—'}</td>
                  <td className="fs-13">{new Date(schedule.date).toLocaleDateString()}</td>
                  <td className="fs-13">{schedule.time}</td>
                  <td className="fs-13" style={{ maxWidth: '200px' }}>
                    {schedule.message ? (
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {schedule.message}
                      </div>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="d-flex justify-content-center gap-2 mt-4">
          <button
            className="btn btn-sm btn-outline-secondary"
            disabled={params.page <= 1}
            onClick={() => setParams({ ...params, page: params.page - 1 })}
          >
            Previous
          </button>
          <span className="btn btn-sm disabled">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            className="btn btn-sm btn-outline-secondary"
            disabled={params.page >= pagination.totalPages}
            onClick={() => setParams({ ...params, page: params.page + 1 })}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
