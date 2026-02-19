'use client'
import { useAdminUsers } from '../hooks/useAdminUsers'

export default function AdminUsersPage() {
  const { users, isLoading, isError, updateRole, params, setParams } = useAdminUsers()

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="fw-600 m0">Users</h2>
        <div className="d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Search name or email..."
            value={params.search}
            onChange={(e) => setParams({ ...params, search: e.target.value, page: 1 })}
            style={{ width: '220px' }}
          />
          <select
            className="form-select"
            value={params.role}
            onChange={(e) => setParams({ ...params, role: e.target.value, page: 1 })}
            style={{ width: '130px' }}
          >
            <option value="">All Roles</option>
            <option value="USER">User</option>
            <option value="AGENT">Agent</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      </div>

      {isLoading && <p className="text-center py-4">Loading...</p>}
      {isError && <p className="text-center py-4 text-danger">Failed to load users.</p>}

      {!isLoading && !isError && (
        <div className="bg-white rounded-3 shadow-sm overflow-hidden">
          <table className="table table-hover m0">
            <thead className="table-light">
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Properties</th>
                <th>Joined</th>
                <th>Change Role</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr><td colSpan={5} className="text-center py-4">No users found.</td></tr>
              )}
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="d-flex align-items-center">
                      {u.avatar ? (
                        <img src={u.avatar} alt={u.name} className="rounded-circle me-2" style={{ width: '36px', height: '36px', objectFit: 'cover' }} />
                      ) : (
                        <div className="bg-secondary rounded-circle me-2 d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                          <i className="bi bi-person text-white"></i>
                        </div>
                      )}
                      <div>
                        <div className="fw-500">{u.name}</div>
                        <div className="fs-12 color-light-2">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${u.role === 'ADMIN' ? 'bg-danger' : u.role === 'AGENT' ? 'bg-primary' : 'bg-secondary'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>{u._count.properties}</td>
                  <td className="fs-12">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={u.role}
                      onChange={(e) => updateRole(u.id, e.target.value)}
                      style={{ width: '110px' }}
                    >
                      <option value="USER">User</option>
                      <option value="AGENT">Agent</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
