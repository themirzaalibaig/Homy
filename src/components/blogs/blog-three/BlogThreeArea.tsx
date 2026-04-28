"use client"
import { useBlogPosts } from '@/hooks/useBlogPosts'
import Link from "next/link"
import ReactPaginate from 'react-paginate';

const BlogThreeArea = () => {
   const { posts, pagination, categories, isLoading, isError, params, setParams } = useBlogPosts({ limit: 6 });

   const handlePageClick = (event: any) => {
      setParams({ page: event.selected + 1 });
   };

   const handleCategoryClick = (categoryId: string | null) => {
      setParams({ categoryId: categoryId ?? undefined, page: 1 });
   };

   if (isLoading) {
      return (
         <div className="blog-section-three mt-130 xl-mt-100 mb-150 xl-mb-100">
            <div className="container"><p>Loading posts...</p></div>
         </div>
      );
   }

   if (isError) {
      return (
         <div className="blog-section-three mt-130 xl-mt-100 mb-150 xl-mb-100">
            <div className="container"><p>Failed to load blog posts.</p></div>
         </div>
      );
   }

   return (
      <div className="blog-section-three mt-130 xl-mt-100 mb-150 xl-mb-100">
         <div className="container">
            <div className="blog-filter-nav">
               <ul className="style-none d-flex justify-content-center flex-wrap isotop-menu-wrapper">
                  <li
                     className={!params.categoryId ? 'is-checked' : ''}
                     onClick={() => handleCategoryClick(null)}
                  >
                     All
                  </li>
                  {categories.map((cat) => (
                     <li
                        key={cat.id}
                        className={params.categoryId === cat.id ? 'is-checked' : ''}
                        onClick={() => handleCategoryClick(cat.id)}
                     >
                        {cat.name}
                     </li>
                  ))}
               </ul>
            </div>

            <div className="row isotop-gallery-2-wrapper pt-60 lg-pt-40">
               {posts.length === 0 && <p className="col-12 text-center">No blog posts found.</p>}
               {posts.map((post) => {
                  const href = `/blog/${post.slug}`
                  const dateLabel = new Date(post.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short' }).toUpperCase()
                  const comments = post._count?.comments ?? 0
                  return (
                  <div key={post.id} className="col-lg-6">
                     <div className="isotop-item">
                        <article className="blog-meta-one mb-70 lg-mb-40">
                           <figure
                              className="post-img border-25 position-relative m0"
                              style={post.coverImage ? { backgroundImage: `url(${post.coverImage})` } : undefined}
                           >
                              <Link href={href} className="stretched-link date tran3s">
                                 {dateLabel}
                              </Link>
                           </figure>
                           <div className="post-data">
                              <div className="post-info">
                                 <Link href={href}>{post.author.name}</Link>
                                 {' '}{comments} comments
                              </div>
                              <div className="d-flex justify-content-between align-items-sm-center flex-wrap">
                                 <Link href={href} className="blog-title">
                                    <h4>{post.title}</h4>
                                 </Link>
                                 <Link href={href} className="read-btn rounded-circle d-flex align-items-center justify-content-center tran3s">
                                    <i className="bi bi-arrow-up-right"></i>
                                 </Link>
                              </div>
                           </div>
                        </article>
                     </div>
                  </div>
               )})}
            </div>

            <div className="pt-20 text-center">
               <ReactPaginate
                  breakLabel="..."
                  nextLabel={<i className="fa-regular fa-chevron-right"></i>}
                  onPageChange={handlePageClick}
                  pageRangeDisplayed={5}
                  pageCount={pagination?.totalPages ?? 1}
                  previousLabel={<i className="fa-regular fa-chevron-left"></i>}
                  renderOnZeroPageCount={null}
                  className="pagination-two d-inline-flex align-items-center justify-content-center style-none"
               />
            </div>
         </div>
      </div>
   )
}

export default BlogThreeArea
