'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useAgentDetail } from '@/hooks/useAgentDetail'

export default function AgentDetailClient({ id }: { id: string }) {
  const { agent, isLoading, isError } = useAgentDetail(id)

  if (isLoading) {
    return (
      <div className="container py-5 mt-150">
        <p>Loading agent…</p>
      </div>
    )
  }

  if (isError || !agent) {
    return (
      <div className="container py-5 mt-150 text-center">
        <h3>Agent not found</h3>
        <Link href="/agent" className="btn-two mt-3 d-inline-block">
          All agents
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-5 mt-150 mb-150">
      <nav className="mb-4">
        <Link href="/agent" className="text-decoration-none color-dark">
          ← Agents
        </Link>
      </nav>
      <div className="row gx-xxl-5 align-items-start">
        <div className="col-lg-4 text-center text-lg-start mb-40">
          {agent.user.avatar ? (
            <Image
              src={agent.user.avatar}
              alt=""
              width={200}
              height={200}
              className="rounded-circle"
              style={{ objectFit: 'cover' }}
            />
          ) : (
            <div className="rounded-circle bg-light d-inline-flex align-items-center justify-content-center" style={{ width: 200, height: 200 }}>
              <i className="bi bi-person fs-1 text-muted" />
            </div>
          )}
          <h1 className="fw-600 mt-30">{agent.user.name}</h1>
          {agent.agency && (
            <p className="m0">
              <Link href={`/agency/${agent.agency.id}`} className="text-decoration-none">
                {agent.agency.name}
              </Link>
            </p>
          )}
          {agent.licenseNumber && <p className="mt-2 m0 fs-14 text-muted">License: {agent.licenseNumber}</p>}
        </div>
        <div className="col-lg-8">
          {agent.user.bio && <p className="fs-20 lh-lg">{agent.user.bio}</p>}
          <h4 className="mt-50 mb-20">Listings</h4>
          <div className="row gx-3">
            {agent.properties.map((p) => {
              const thumb = p.images[0]?.url
              return (
                <div key={p.id} className="col-md-6 mb-30">
                  <Link href={`/listings/${p.slug}`} className="text-decoration-none color-dark d-block border rounded-3 overflow-hidden">
                    {thumb ? (
                      <Image src={thumb} alt="" width={400} height={220} className="w-100" style={{ objectFit: 'cover', height: 180 }} />
                    ) : (
                      <div className="bg-light" style={{ height: 180 }} />
                    )}
                    <div className="p-20">
                      <div className="fw-500">{p.title}</div>
                      <div className="fs-14 text-muted">{p.city}</div>
                      <div className="fw-600 mt-1">${p.price.toLocaleString()}</div>
                    </div>
                  </Link>
                </div>
              )
            })}
          </div>
          {agent.properties.length === 0 && <p className="text-muted">No active listings.</p>}
        </div>
      </div>
    </div>
  )
}
