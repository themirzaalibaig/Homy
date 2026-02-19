'use client'
import { useAdminProperties } from '../hooks/useAdminProperties'

export default function AdminPropertiesPage() {
  const { properties, isLoading, isError, toggleFeatured, params, setParams } = useAdminProperties()

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="fw-600 m0">Properties</h2>
        <div className="d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Search..."
            value={params.search}
            onChange={(e) => setParams({ ...params, search: e.target.value, page: 1 })}
            style={{ width: '200px' }}
          />
          <select
            className="form-select"
            value={params.status}
            onChange={(e) => setParams({ ...params, status: e.target.value, page: 1 })}
            style={{ width: '150px' }}
          >
            <option value="">All Status</option>
            <option value="FOR_SALE">For Sale</option>
            <option value="FOR_RENT">For Rent</option>
          </select>
        </div>
      </div>

      {isLoading && <p className="text-center py-4">Loading...</p>}
      {isError && <p className="text-center py-4 text-danger">Failed to load properties.</p>}

      {!isLoading && !isError && (
        <div className="bg-white rounded-3 shadow-sm overflow-hidden">
          <table className="table table-hover m0">
            <thead className="table-light">
              <tr>
                <th>Property</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Price</th>
                <th>Views</th>
                <th>Featured</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {properties.length === 0 && (
                <tr><td colSpan={7} className="text-center py-4">No properties found.</td></tr>
              )}
              {properties.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="d-flex align-items-center">
                      {p.images[0]?.url ? (
                        <img src={p.images[0].url} alt={p.title} className="rounded me-2" style={{ width: '40px', height: '40px', objectFit: 'cover' }} />
                      ) : (
                        <div className="bg-secondary rounded me-2 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                          <i className="bi bi-house text-white"></i>
                        </div>
                      )}
                      <div>
                        <div className="fw-500">{p.title}</div>
                        <div className="fs-12 color-light-2">{p.city}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="fs-14">{p.user.name}</div>
                    <div className="fs-12 color-light-2">{p.user.email}</div>
                  </td>
                  <td><span className="badge bg-secondary">{p.status.replace('_', ' ')}</span></td>
                  <td>${Number(p.price).toLocaleString()}</td>
                  <td>{p.viewCount}</td>
                  <td>
                    <button
                      className={`btn btn-sm ${p.featured ? 'btn-warning' : 'btn-outline-secondary'}`}
                      onClick={() => toggleFeatured(p.id, !p.featured)}
                    >
                      {p.featured ? 'Featured' : 'Set Featured'}
                    </button>
                  </td>
                  <td className="fs-12">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
