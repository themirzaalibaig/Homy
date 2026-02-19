'use client'
import { useState } from 'react'
import { useAdminReviews } from './hooks/useAdminReviews'

export default function AdminReviewsPage() {
  const { reviews, comments, isLoading, deleteReview, deleteComment } = useAdminReviews()
  const [tab, setTab] = useState<'reviews' | 'comments'>('reviews')

  return (
    <div>
      <h2 className="fw-600 mb-4">Reviews & Comments</h2>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${tab === 'reviews' ? 'active' : ''}`} onClick={() => setTab('reviews')}>
            Property Reviews ({reviews.length})
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${tab === 'comments' ? 'active' : ''}`} onClick={() => setTab('comments')}>
            Blog Comments ({comments.length})
          </button>
        </li>
      </ul>

      {isLoading && <p className="text-center py-4">Loading...</p>}

      {!isLoading && tab === 'reviews' && (
        <div className="bg-white rounded-3 shadow-sm overflow-hidden">
          <table className="table table-hover m0">
            <thead className="table-light">
              <tr>
                <th>User</th>
                <th>Property</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0 && <tr><td colSpan={6} className="text-center py-4">No reviews.</td></tr>}
              {reviews.map((review) => (
                <tr key={review.id}>
                  <td>
                    <div className="d-flex align-items-center">
                      {review.user.avatar ? (
                        <img src={review.user.avatar} alt="" className="rounded-circle me-2" style={{ width: '32px', height: '32px', objectFit: 'cover' }} />
                      ) : (
                        <div className="bg-secondary rounded-circle me-2 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                          <i className="bi bi-person text-white fs-12"></i>
                        </div>
                      )}
                      <span className="fs-14">{review.user.name}</span>
                    </div>
                  </td>
                  <td className="fs-14">{review.property.title}</td>
                  <td>
                    <div className="d-flex align-items-center">
                      <i className="bi bi-star-fill text-warning me-1 fs-12"></i>
                      <span>{review.rating}/5</span>
                    </div>
                  </td>
                  <td className="fs-13" style={{ maxWidth: '200px' }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{review.comment}</div>
                  </td>
                  <td className="fs-12">{new Date(review.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => deleteReview(review.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!isLoading && tab === 'comments' && (
        <div className="bg-white rounded-3 shadow-sm overflow-hidden">
          <table className="table table-hover m0">
            <thead className="table-light">
              <tr>
                <th>Author</th>
                <th>Post</th>
                <th>Comment</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {comments.length === 0 && <tr><td colSpan={5} className="text-center py-4">No comments.</td></tr>}
              {comments.map((comment) => (
                <tr key={comment.id}>
                  <td>
                    <div className="d-flex align-items-center">
                      {comment.author.avatar ? (
                        <img src={comment.author.avatar} alt="" className="rounded-circle me-2" style={{ width: '32px', height: '32px', objectFit: 'cover' }} />
                      ) : (
                        <div className="bg-secondary rounded-circle me-2 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                          <i className="bi bi-person text-white fs-12"></i>
                        </div>
                      )}
                      <span className="fs-14">{comment.author.name}</span>
                    </div>
                  </td>
                  <td className="fs-14">{comment.post.title}</td>
                  <td className="fs-13" style={{ maxWidth: '200px' }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{comment.content}</div>
                  </td>
                  <td className="fs-12">{new Date(comment.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => deleteComment(comment.id)}>Delete</button>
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
