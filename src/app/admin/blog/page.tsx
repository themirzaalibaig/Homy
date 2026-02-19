'use client'
import { useState } from 'react'
import { useAdminBlog } from './hooks/useAdminBlog'

export default function AdminBlogPage() {
  const { posts, isLoading, isError, createPost, updatePost, deletePost, categories, pagination, params, setParams } = useAdminBlog()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', excerpt: '', published: false, categoryId: '' })

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return
    await createPost({
      title: form.title.trim(),
      content: form.content.trim(),
      excerpt: form.excerpt.trim() || undefined,
      published: form.published,
      categoryId: form.categoryId || undefined,
    })
    setForm({ title: '', content: '', excerpt: '', published: false, categoryId: '' })
    setShowForm(false)
  }

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="fw-600 m0">Blog Posts</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Post'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-3 shadow-sm p-4 mb-4">
          <h5 className="fw-500 mb-3">Create New Post</h5>
          <form onSubmit={handleCreate}>
            <div className="mb-3">
              <input type="text" className="form-control" placeholder="Post title*" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="mb-3">
              <input type="text" className="form-control" placeholder="Excerpt (optional)" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
            </div>
            <div className="mb-3">
              <select className="form-select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">No category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="mb-3">
              <textarea className="form-control" rows={5} placeholder="Post content*" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required />
            </div>
            <div className="mb-3 form-check">
              <input type="checkbox" className="form-check-input" id="published" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
              <label className="form-check-label" htmlFor="published">Publish immediately</label>
            </div>
            <button type="submit" className="btn btn-success">Create Post</button>
          </form>
        </div>
      )}

      {isLoading && <p className="text-center py-4">Loading...</p>}
      {isError && <p className="text-center py-4 text-danger">Failed to load posts.</p>}

      {!isLoading && !isError && (
        <div className="bg-white rounded-3 shadow-sm overflow-hidden">
          <table className="table table-hover m0">
            <thead className="table-light">
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Comments</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.length === 0 && <tr><td colSpan={7} className="text-center py-4">No posts found.</td></tr>}
              {posts.map((post) => (
                <tr key={post.id}>
                  <td className="fw-500">{post.title}</td>
                  <td className="fs-14">{post.author.name}</td>
                  <td className="fs-14">{post.category?.name ?? '—'}</td>
                  <td>{post._count.comments}</td>
                  <td>
                    <span className={`badge ${post.published ? 'bg-success' : 'bg-secondary'}`}>
                      {post.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="fs-12">{new Date(post.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="d-flex gap-1">
                      <button
                        className={`btn btn-sm ${post.published ? 'btn-outline-secondary' : 'btn-outline-success'}`}
                        onClick={() => updatePost(post.slug, { published: !post.published })}
                      >
                        {post.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => deletePost(post.slug)}>Delete</button>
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
