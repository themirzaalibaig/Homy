"use client"
import { useBlogPosts } from '@/hooks/useBlogPosts'
import BlogSidebar from '../common-blog/BlogSidebar'
import Image from "next/image"
import Link from "next/link"
import ReactPaginate from 'react-paginate';

import paginateIcon from "@/assets/images/icon/icon_46.svg";

const BlogTwoArea = () => {
   const { posts, pagination, isLoading, isError, params, setParams } = useBlogPosts({ limit: 5 });

   const handlePageClick = (event: any) => {
      setParams({ page: event.selected + 1 });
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
            <div className="row gx-xl-5">
               <div className="col-lg-8">
                  {posts.length === 0 && <p className="text-center">No blog posts found.</p>}
                  {posts.map((post) => (
                     <article key={post.id} className="blog-meta-three mb-70 lg-mb-40 wow fadeInUp">
                        {post.featuredImage && (
                           <figure
                              className="post-img position-relative m0"
                              style={{ backgroundImage: `url(${post.featuredImage})` }}
                           >
                              <Link href="/blog_details" className="stretched-link fw-500 date tran3s">
                                 {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short' }).toUpperCase() : ''}
                              </Link>
                           </figure>
                        )}
                        <div className="post-data">
                           <div className="post-info">
                              <Link href="/blog_details">{post.author.name}</Link>
                              {' '}{post.commentCount} comments
                           </div>
                           <Link href="/blog_details" className="blog-title d-block"><h4>{post.title}</h4></Link>
                           <p>{post.excerpt ?? ''}</p>
                           <Link href="/blog_details" className="btn-eight"><span>Read More</span> <i className="bi bi-arrow-up-right"></i></Link>
                        </div>
                     </article>
                  ))}

                  <ReactPaginate
                     breakLabel="..."
                     nextLabel={<Image src={paginateIcon} alt="" className="ms-2" />}
                     onPageChange={handlePageClick}
                     pageRangeDisplayed={3}
                     pageCount={pagination?.totalPages ?? 1}
                     previousLabel={<Image src={paginateIcon} alt="" className="ms-2" />}
                     renderOnZeroPageCount={null}
                     className="pagination-one square d-flex align-items-center style-none pt-30"
                  />
               </div>
               <BlogSidebar style={true} />
            </div>
         </div>
      </div>
   )
}

export default BlogTwoArea
