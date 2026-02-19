"use client"
import { useReviews } from "@/app/dashboard/review/hooks/useReviews"
import Link from "next/link"

const UserReview = () => {
   const { reviews, isLoading, isError } = useReviews();

   if (isLoading) {
      return <p className="text-center py-4">Loading reviews...</p>;
   }

   if (isError) {
      return <p className="text-center py-4 text-danger">Failed to load reviews.</p>;
   }

   if (reviews.length === 0) {
      return <p className="text-center py-4">No reviews yet.</p>;
   }

   return (
      <>
         {reviews.map((item) => (
            <div key={item.id} className="review">
               {item.user.avatar ? (
                  <img src={item.user.avatar} alt={item.user.name} className="rounded-circle avatar" style={{ objectFit: 'cover' }} />
               ) : (
                  <div className="rounded-circle avatar bg-secondary d-flex align-items-center justify-content-center">
                     <i className="fa-regular fa-user text-white"></i>
                  </div>
               )}
               <div className="text">
                  <div className="d-sm-flex justify-content-between">
                     <div>
                        <h6 className="name">{item.user.name}</h6>
                        <div className="time fs-16">{new Date(item.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: '2-digit' })}</div>
                     </div>
                     <ul className="rating style-none d-flex xs-mt-10">
                        <li><span className="fst-italic me-2">({item.rating} Rating)</span></li>
                        {Array.from({ length: Math.round(item.rating) }).map((_, i) => (
                           <li key={i}><i className="fa-sharp fa-solid fa-star"></i></li>
                        ))}
                     </ul>
                  </div>
                  {item.title && <h6 className="mt-10">{item.title}</h6>}
                  <p className="fs-20 mt-20 mb-30">{item.comment}</p>
                  <div className="d-flex review-help-btn">
                     <Link href="#" className="me-5"><i className="fa-sharp fa-regular fa-thumbs-up"></i> <span>Helpful</span></Link>
                     <Link href="#" className="me-5"><i className="fa-sharp fa-regular fa-flag-swallowtail"></i> <span>Flag</span></Link>
                     <Link href="#"><i className="fa-sharp fa-regular fa-reply"></i> <span>Reply</span></Link>
                  </div>
               </div>
            </div>
         ))}
      </>
   )
}

export default UserReview
