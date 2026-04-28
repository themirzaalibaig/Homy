'use client'
import Image from 'next/image'
import Link from 'next/link'
import HeaderFour from '@/layouts/headers/HeaderFour'
import FooterFour from '@/layouts/footers/FooterFour'
import FancyBanner from '@/components/common/FancyBanner'
import { useBlogPost } from '@/hooks/useBlogPost'

export default function BlogPostPageContent({ slug }: { slug: string }) {
  const { post, isLoading, isError } = useBlogPost(slug)

  if (isLoading) {
    return (
      <>
        <HeaderFour />
        <div className="container py-5 mt-150">
          <p>Loading article…</p>
        </div>
        <FooterFour />
      </>
    )
  }

  if (isError || !post) {
    return (
      <>
        <HeaderFour />
        <div className="container py-5 mt-150 text-center">
          <h3>Article not found</h3>
          <Link href="/blog" className="btn-two mt-3 d-inline-block">
            Back to blog
          </Link>
        </div>
        <FooterFour />
      </>
    )
  }

  return (
    <>
      <HeaderFour />
      <div className="blog-details border-top mt-130 xl-mt-100 pt-100 xl-pt-80 mb-150 xl-mb-100">
        <div className="container">
          <nav className="mb-4">
            <Link href="/blog" className="text-decoration-none color-dark">
              ← All posts
            </Link>
          </nav>
          <div className="row gx-xl-5">
            <div className="col-lg-8">
              <div className="blog-post-meta mb-40">
                <div className="post-info">
                  <Link href="/blog">{post.author.name}</Link>
                  {post.readingTime != null && (
                    <span>
                      {' '}
                      · {post.readingTime} min read
                    </span>
                  )}
                  {' '}
                  · {new Date(post.createdAt).toLocaleDateString()}
                </div>
                <h1 className="blog-title mt-3">{post.title}</h1>
                {post.excerpt && <p className="fs-20 color-dark mt-3">{post.excerpt}</p>}
              </div>
              {post.coverImage && (
                <figure className="post-img position-relative m0 mb-50 border-20 overflow-hidden">
                  <Image
                    src={post.coverImage}
                    alt=""
                    width={1200}
                    height={640}
                    className="w-100 h-auto"
                    style={{ objectFit: 'cover' }}
                  />
                </figure>
              )}
              <article
                className="post-data blog-post-body fs-20 lh-lg"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
              {post.tags?.length > 0 && (
                <div className="mt-50 pt-40 border-top">
                  <span className="fw-500 me-2">Tags:</span>
                  {post.tags.map(({ tag }) => (
                    <span key={tag.id} className="badge bg-light text-dark me-1">
                      {tag.name}
                    </span>
                  ))}
                </div>
              )}
              {post.comments.length > 0 && (
                <div className="mt-60">
                  <h4 className="mb-30">Comments</h4>
                  <ul className="style-none">
                    {post.comments.map((c) => (
                      <li key={c.id} className="border-bottom pb-30 mb-30">
                        <div className="d-flex align-items-center mb-2">
                          {c.author.avatar ? (
                            <img
                              src={c.author.avatar}
                              alt=""
                              className="rounded-circle me-2"
                              width={40}
                              height={40}
                            />
                          ) : null}
                          <strong>{c.author.name}</strong>
                          <span className="ms-2 fs-14 color-light-2">
                            {new Date(c.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="m0">{c.content}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <FancyBanner />
      <FooterFour />
    </>
  )
}
