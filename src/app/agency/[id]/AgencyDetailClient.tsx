'use client'
import Link from 'next/link'
import { Rating } from 'react-simple-star-rating'
import { useAgencyDetail } from '@/hooks/useAgencyDetail'

export default function AgencyDetailClient({ id }: { id: string }) {
  const { agency, reviews, isLoading, isError } = useAgencyDetail(id)

  if (isLoading) {
    return (
      <div className="container py-5 mt-150">
        <p>Loading agency…</p>
      </div>
    )
  }

  if (isError || !agency) {
    return (
      <div className="container py-5 mt-150 text-center">
        <h3>Agency not found</h3>
        <Link href="/agency" className="btn-two mt-3 d-inline-block">
          All agencies
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-5 mt-150 mb-150">
      <nav className="mb-4">
        <Link href="/agency" className="text-decoration-none color-dark">
          ← Agencies
        </Link>
      </nav>
      <div className="row gx-xxl-5">
        <div className="col-lg-8">
          <div className="d-flex align-items-start gap-4 mb-40">
            {agency.logo ? (
              <img src={agency.logo} alt="" style={{ maxWidth: 140, maxHeight: 100, objectFit: 'contain' }} />
            ) : null}
            <div>
              <h1 className="fw-600">{agency.name}</h1>
              <div className="d-flex align-items-center gap-2">
                <Rating initialValue={agency.rating ?? 0} allowFraction readonly size={20} />
                <span>{agency.rating?.toFixed(1) ?? '—'}</span>
                <span className="text-muted">({agency.reviewCount} reviews)</span>
              </div>
              {agency.city && <p className="mt-2 m0">{agency.city}</p>}
            </div>
          </div>
          {agency.description && <p className="fs-20 lh-lg">{agency.description}</p>}
          <div className="mt-50">
            <h4 className="mb-20">Agents</h4>
            <ul className="style-none row gx-3">
              {agency.agents.map((a) => (
                <li key={a.id} className="col-md-6 mb-20">
                  <Link href={`/agent/${a.id}`} className="d-block border rounded-3 p-20 text-decoration-none color-dark">
                    <strong>{a.user.name}</strong>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="bg-white shadow4 border-20 p-30">
            <h5 className="mb-20">Contact</h5>
            {agency.phone && <p className="m0 mb-10">{agency.phone}</p>}
            {agency.email && <p className="m0 mb-10">{agency.email}</p>}
            {agency.website && (
              <a href={agency.website} target="_blank" rel="noopener noreferrer" className="d-inline-block">
                Website
              </a>
            )}
          </div>
          {reviews.length > 0 && (
            <div className="bg-white shadow4 border-20 p-30 mt-30">
              <h5 className="mb-20">Recent reviews</h5>
              <ul className="style-none">
                {reviews.map((r) => (
                  <li key={r.id} className="mb-20 pb-20 border-bottom">
                    <div className="d-flex align-items-center gap-2 mb-5">
                      <Rating initialValue={r.rating} readonly size={16} />
                      <strong>{r.user.name}</strong>
                    </div>
                    <p className="m0 fs-16">{r.comment}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
