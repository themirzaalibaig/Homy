'use client'
import { useState } from 'react'
import { useAdminPricing } from './hooks/useAdminPricing'

export default function AdminPricingPage() {
  const { plans, isLoading, isError, updatePlan, isUpdating } = useAdminPricing()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<{
    price: number
    description: string
    features: string
    isActive: boolean
  }>({ price: 0, description: '', features: '', isActive: true })

  const startEdit = (plan: { id: string; price: number; description: string | null; features: string[]; isActive: boolean }) => {
    setEditingId(plan.id)
    setEditValues({
      price: plan.price,
      description: plan.description ?? '',
      features: plan.features.join('\n'),
      isActive: plan.isActive,
    })
  }

  const handleSave = async (id: string) => {
    await updatePlan(id, {
      price: editValues.price,
      description: editValues.description || undefined,
      features: editValues.features.split('\n').map((f) => f.trim()).filter(Boolean),
      isActive: editValues.isActive,
    })
    setEditingId(null)
  }

  return (
    <div>
      <h2 className="fw-600 mb-4">Pricing Plans</h2>

      {isLoading && <p className="text-center py-4">Loading...</p>}
      {isError && <p className="text-center py-4 text-danger">Failed to load pricing plans.</p>}

      {!isLoading && !isError && (
        <div className="row g-4">
          {plans.length === 0 && <p className="text-center py-4 col-12">No pricing plans found.</p>}
          {plans.map((plan) => (
            <div key={plan.id} className="col-lg-4 col-md-6">
              <div className="bg-white rounded-3 shadow-sm p-4 h-100">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h5 className="fw-600 m0">{plan.name}</h5>
                  <span className={`badge ${plan.isActive ? 'bg-success' : 'bg-secondary'}`}>
                    {plan.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="fs-12 color-light-2 mb-3 text-uppercase">{plan.tier}</p>

                {editingId === plan.id ? (
                  <div>
                    <div className="mb-3">
                      <label className="form-label fs-13 fw-500">Price ($/month)</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={editValues.price}
                        min={0}
                        onChange={(e) => setEditValues({ ...editValues, price: Number(e.target.value) })}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fs-13 fw-500">Description</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={editValues.description}
                        onChange={(e) => setEditValues({ ...editValues, description: e.target.value })}
                        placeholder="Plan description"
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fs-13 fw-500">Features (one per line)</label>
                      <textarea
                        className="form-control form-control-sm"
                        rows={5}
                        value={editValues.features}
                        onChange={(e) => setEditValues({ ...editValues, features: e.target.value })}
                        placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
                      />
                    </div>
                    <div className="mb-3 form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id={`active-${plan.id}`}
                        checked={editValues.isActive}
                        onChange={(e) => setEditValues({ ...editValues, isActive: e.target.checked })}
                      />
                      <label className="form-check-label fs-13" htmlFor={`active-${plan.id}`}>
                        Plan is active
                      </label>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-success flex-fill"
                        onClick={() => handleSave(plan.id)}
                        disabled={isUpdating}
                      >
                        {isUpdating ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        className="btn btn-sm btn-outline-secondary flex-fill"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="mb-3">
                      <span className="fs-28 fw-700 color-dark">${plan.price}</span>
                      <span className="fs-14 color-light-2">/month</span>
                    </div>
                    {plan.description && (
                      <p className="fs-14 color-light-2 mb-3">{plan.description}</p>
                    )}
                    <ul className="list-unstyled mb-4">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="fs-14 mb-1">
                          <i className="bi bi-check-circle-fill text-success me-2 fs-12"></i>
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <button
                      className="btn btn-sm btn-outline-primary w-100"
                      onClick={() => startEdit(plan)}
                    >
                      Edit Plan
                    </button>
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
