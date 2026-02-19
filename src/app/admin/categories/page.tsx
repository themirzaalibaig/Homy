'use client'
import { useState } from 'react'
import { useAdminCategories } from './hooks/useAdminCategories'

export default function AdminCategoriesPage() {
  const { categories, isLoading, isError, createCategory, updateCategory, deleteCategory } = useAdminCategories()
  const [newName, setNewName] = useState('')
  const [newIcon, setNewIcon] = useState('')
  const [editingSlug, setEditingSlug] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editIcon, setEditIcon] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    await createCategory({ name: newName.trim(), icon: newIcon.trim() || undefined })
    setNewName('')
    setNewIcon('')
  }

  const startEdit = (slug: string, name: string, icon: string | null) => {
    setEditingSlug(slug)
    setEditName(name)
    setEditIcon(icon ?? '')
  }

  const handleUpdate = async (slug: string) => {
    await updateCategory(slug, { name: editName.trim(), icon: editIcon.trim() || undefined })
    setEditingSlug(null)
  }

  return (
    <div>
      <h2 className="fw-600 mb-4">Categories</h2>

      {/* Add form */}
      <div className="bg-white rounded-3 shadow-sm p-4 mb-4">
        <h5 className="fw-500 mb-3">Add New Category</h5>
        <form onSubmit={handleCreate} className="d-flex gap-2 flex-wrap">
          <input
            type="text"
            className="form-control"
            placeholder="Category name*"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            style={{ width: '200px' }}
            required
          />
          <input
            type="text"
            className="form-control"
            placeholder="Icon URL (optional)"
            value={newIcon}
            onChange={(e) => setNewIcon(e.target.value)}
            style={{ width: '200px' }}
          />
          <button type="submit" className="btn btn-primary">Add Category</button>
        </form>
      </div>

      {isLoading && <p className="text-center py-4">Loading...</p>}
      {isError && <p className="text-center py-4 text-danger">Failed to load categories.</p>}

      {!isLoading && !isError && (
        <div className="bg-white rounded-3 shadow-sm overflow-hidden">
          <table className="table table-hover m0">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Properties</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 && (
                <tr><td colSpan={4} className="text-center py-4">No categories yet.</td></tr>
              )}
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    {editingSlug === cat.slug ? (
                      <div className="d-flex gap-2">
                        <input
                          className="form-control form-control-sm"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          style={{ width: '150px' }}
                        />
                        <input
                          className="form-control form-control-sm"
                          value={editIcon}
                          onChange={(e) => setEditIcon(e.target.value)}
                          placeholder="Icon URL"
                          style={{ width: '150px' }}
                        />
                      </div>
                    ) : (
                      <div className="d-flex align-items-center">
                        {cat.icon && <img src={cat.icon} alt="" className="me-2" style={{ width: '20px', height: '20px' }} />}
                        <span className="fw-500">{cat.name}</span>
                      </div>
                    )}
                  </td>
                  <td className="color-light-2 fs-13">{cat.slug}</td>
                  <td>{cat._count.properties}</td>
                  <td>
                    <div className="d-flex gap-2">
                      {editingSlug === cat.slug ? (
                        <>
                          <button className="btn btn-sm btn-success" onClick={() => handleUpdate(cat.slug)}>Save</button>
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditingSlug(null)}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="btn btn-sm btn-outline-primary" onClick={() => startEdit(cat.slug, cat.name, cat.icon)}>Edit</button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => deleteCategory(cat.slug)}>Delete</button>
                        </>
                      )}
                    </div>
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
