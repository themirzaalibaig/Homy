"use client"
import { useBlogPosts } from '@/hooks/useBlogPosts'
import BlogSidebar from '../common-blog/BlogSidebar'
import Image from "next/image"
import Link from "next/link"
import ReactPaginate from 'react-paginate';

import paginateIcon from "@/assets/images/icon/icon_46.svg";

const BlogOneArea = () => {
   const { posts, pagination, categories, tags, isLoading, isError, params, setParams } = useBlogPosts({ limit: 6 });

   const handlePageClick = (event: any) => {
      setParams({ page: event.selected + 1 });
   };

   if (isLoading) {
      return (
         <div className='blog-section-three mt-130 xl-mt-100 mb-150 xl-mb-100'>
            <div className="container"><p>Loading posts...</p></div>
         </div>
      );
   }

   if (isError) {
      return (
         <div className='blog-section-three mt-130 xl-mt-100 mb-150 xl-mb-100'>
            <div className="container"><p>Failed to load blog posts.</p></div>
         </div>
      );
   }

   return (
      <div className='blog-section-three mt-130 xl-mt-100 mb-150 xl-mb-100'>
         <div className="container container-large">
            <div className="row">
               <div className="col-lg-8">
                  <div className="row gx-xxl-5">
                     {posts.length === 0 && <p className="text-center">No blog posts found.</p>}
                     {posts.map((post) => {
                        const detailHref = `/blog/${post.slug}`
                        const dateLabel = new Date(post.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short' }).toUpperCase()
                        const comments = post._count?.comments ?? 0
                        return (
                        <div key={post.id} className="col-md-6">
                           <article className="blog-meta-two tran3s position-relative z-1 mb-70 lg-mb-40 wow fadeInUp">
                              <figure
                                 className="post-img position-relative m0"
                                 style={post.coverImage ? { backgroundImage: `url(${post.coverImage})` } : undefined}
                              >
                                 <Link href={detailHref} className="date">
                                    {dateLabel}
                                 </Link>
                              </figure>
                              <div className="post-data">
                                 <div className="post-info">
                                    <Link href={detailHref}>{post.author.name}</Link>
                                    {' '}{comments} comments
                                 </div>
                                 <div className="d-flex justify-content-between align-items-sm-center flex-wrap">
                                    <Link href={detailHref} className="blog-title"><h4>{post.title}</h4></Link>
                                    <Link href={detailHref} className="btn-four"><i className="bi bi-arrow-up-right"></i></Link>
                                 </div>
                              </div>
                              <div className="hover-content tran3s">
                                 <Link href={detailHref} className="date">
                                    {dateLabel}
                                 </Link>
                                 <div className="post-data">
                                    <div className="post-info">
                                       <Link href={detailHref}>{post.author.name}</Link>
                                       {' '}{comments} comments
                                    </div>
                                    <div className="d-flex justify-content-between align-items-sm-center flex-wrap">
                                       <Link href={detailHref} className="blog-title"><h4>{post.title}</h4></Link>
                                    </div>
                                 </div>
                                 <Link href={detailHref} className="btn-four inverse rounded-circle"><i className="fa-thin fa-arrow-up-right"></i></Link>
                              </div>
                           </article>
                        </div>
                     )})}
                  </div>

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
               <BlogSidebar />
            </div>
         </div>
      </div>
   )
}

export default BlogOneArea
