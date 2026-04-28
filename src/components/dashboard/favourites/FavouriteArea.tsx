"use client"
import Link from "next/link"
import { useFavourites } from "@/app/dashboard/favourites/hooks/useFavourites"

const FavouriteArea = () => {
   const { favorites, isLoading, isError, removeFavorite, pagination, params, setParams } = useFavourites()

   if (isLoading) return <p className="text-center py-4">Loading favourites...</p>
   if (isError) return <p className="text-center py-4 text-danger">Failed to load favourites.</p>
   if (favorites.length === 0) return <p className="text-center py-4">No favourites yet.</p>

   return (
      <>
         <div className="row gx-xxl-5">
            {favorites.map((item) => (
               <div key={item.id} className="col-lg-4 col-md-6 d-flex mb-50">
                  <div className="listing-card-one border-25 h-100 w-100">
                     <div className="img-gallery p-15">
                        <div className="position-relative border-25 overflow-hidden">
                           <div className="tag border-25">{item.property.status.replace('_', ' ')}</div>
                           <button
                              className="fav-btn tran3s"
                              onClick={() => removeFavorite(item.property.id)}
                              title="Remove favourite"
                           >
                              <i className="fa-solid fa-heart text-danger"></i>
                           </button>
                           {item.property.images[0]?.url ? (
                              <img
                                 src={item.property.images[0].url}
                                 className="w-100"
                                 alt={item.property.title}
                                 style={{ height: '220px', objectFit: 'cover' }}
                              />
                           ) : (
                              <div className="bg-secondary d-flex align-items-center justify-content-center" style={{ height: '220px' }}>
                                 <i className="fa-regular fa-image text-white fs-24"></i>
                              </div>
                           )}
                        </div>
                     </div>
                     <div className="property-info p-25">
                        <Link href={`/listings/${item.property.slug}`} className="title tran3s">{item.property.title}</Link>
                        <div className="address">{item.property.address ?? item.property.city}</div>
                        <div className="pl-footer top-border d-flex align-items-center justify-content-between">
                           <strong className="price fw-500 color-dark">${item.property.price.toLocaleString()}</strong>
                           <Link href={`/listings/${item.property.slug}`} className="btn-four rounded-circle">
                              <i className="bi bi-arrow-up-right"></i>
                           </Link>
                        </div>
                     </div>
                  </div>
               </div>
            ))}
         </div>
         {pagination && pagination.totalPages > 1 && (
            <div className="d-flex justify-content-center mt-30">
               {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                     key={page}
                     className={`btn btn-sm me-1 ${params.page === page ? 'btn-primary' : 'btn-outline-secondary'}`}
                     onClick={() => setParams({ ...params, page })}
                  >
                     {page}
                  </button>
               ))}
            </div>
         )}
      </>
   )
}

export default FavouriteArea
