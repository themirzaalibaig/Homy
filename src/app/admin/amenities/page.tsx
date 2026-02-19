'use client'
import { useState } from 'react'
import { useAdminAmenities } from './hooks/useAdminAmenities'

export default function AdminAmenitiesPage() {
  const { amenities, isLoading, isError, createAmenity, updateAmenity, deleteAmenity } = useAdminAmenities()
  const [newName, setNewName] = useState('')
  const [newIcon, setNewIcon] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editIcon, setEditIcon] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    await createAmenity({ name: newName.trim(), icon: newIcon.trim() || undefined })
    setNewName('')
    setNewIcon('')
  }

  const startEdit = (id: string, name: string, icon: string | null) => {
    setEditingId(id)
    setEditName(name)
    setEditIcon(icon ?? '')
  }

  const handleUpdate = async (id: string) => {
    await updateAmenity(id, { name: editName.trim(), icon: editIcon.trim() || undefined })
    setEditingId(null)
  }

  return (
    <div>
      <h2 className="fw-600 mb-4">Amenities</h2>

      <div className="bg-white rounded-3 shadow-sm p-4 mb-4">
        <h5 className="fw-500 mb-3">Add New Amenity</h5>
        <form onSubmit={handleCreate} className="d-flex gap-2 flex-wrap">
          <input
            type="text"
            className="form-control"
            placeholder="Amenity name*"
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
          <button type="submit" className="btn btn-primary">Add Amenity</button>
        </form>
      </div>

      {isLoading && <p className="text-center py-4">Loading...</p>}
      {isError && <p className="text-center py-4 text-danger">Failed to load amenities.</p>}

      {!isLoading && !isError && (
        <div className="row g-3">
          {amenities.length === 0 && <p className="text-center py-4 col-12">No amenities yet.</p>}
          {amenities.map((amenity) => (
            <div key={amenity.id} className="col-lg-3 col-md-4 col-sm-6">
              <div className="bg-white rounded-3 shadow-sm p-3">
                {editingId === amenity.id ? (
                  <div>
                    <input
                      className="form-control form-control-sm mb-2"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Name"
                    />
                    <input
                      className="form-control form-control-sm mb-2"
                      value={editIcon}
                      onChange={(e) => setEditIcon(e.target.value)}
                      placeholder="Icon URL"
                    />
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-success flex-fill" onClick={() => handleUpdate(amenity.id)}>Save</button>
                      <button className="btn btn-sm btn-outline-secondary flex-fill" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="d-flex align-items-center mb-2">
                      {amenity.icon && <img src={amenity.icon} alt="" className="me-2" style={{ width: '20px', height: '20px' }} />}
                      <span className="fw-500">{amenity.name}</span>
                    </div>
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-primary flex-fill" onClick={() => startEdit(amenity.id, amenity.name, amenity.icon)}>Edit</button>
                      <button className="btn btn-sm btn-outline-danger flex-fill" onClick={() => deleteAmenity(amenity.id)}>Delete</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
