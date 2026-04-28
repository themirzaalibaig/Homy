"use client"
import { useAgencies } from "@/hooks/useAgencies";
import NiceSelect from "@/ui/NiceSelect"
import Image from "next/image"
import Link from "next/link"
import { Rating } from "react-simple-star-rating";
import ReactPaginate from 'react-paginate';

import paginateIcon from "@/assets/images/icon/icon_46.svg";

const AgencyArea = () => {
   const { agencies, pagination, isLoading, isError, params, setParams } = useAgencies();

   const handlePageClick = (event: any) => {
      setParams({ ...params, page: event.selected + 1 });
   };

   const selectHandler = (e: any) => { };

   if (isLoading) {
      return (
         <div className="agency-section mt-130 xl-mt-100 mb-150 xl-mb-100">
            <div className="container"><p>Loading agencies...</p></div>
         </div>
      );
   }

   if (isError) {
      return (
         <div className="agency-section mt-130 xl-mt-100 mb-150 xl-mb-100">
            <div className="container"><p>Failed to load agencies. Please try again later.</p></div>
         </div>
      );
   }

   const total = pagination?.totalItems ?? agencies.length;
   const start = total === 0 ? 0 : ((params.page ?? 1) - 1) * (params.limit ?? 12) + 1;
   const end = Math.min(start + agencies.length - 1, total);

   return (
      <div className="agency-section mt-130 xl-mt-100 mb-150 xl-mb-100">
         <div className="container">
            <div className="listing-header-filter d-sm-flex justify-content-between align-items-center mb-35">
               <div>Showing <span className="color-dark fw-500">{start}–{end}</span> of <span
                  className="color-dark fw-500">{total}</span> results</div>
               <div className="d-flex align-items-center xs-mt-20">
                  <div className="short-filter d-flex align-items-center">
                     <div className="fs-16 me-2">Short by:</div>
                     <NiceSelect
                        className="nice-select rounded-0"
                        options={[
                           { value: "01", text: "Popular" },
                           { value: "02", text: "Best Rating" },
                           { value: "03", text: "Price Low" },
                           { value: "04", text: "Price High" },
                        ]}
                        defaultCurrent={0}
                        onChange={selectHandler}
                        name=""
                        placeholder="" />
                  </div>
               </div>
            </div>
            <div className="row gx-xxl-5">
               {agencies.length === 0 && (
                  <div className="col-12 text-center py-5">
                     <p>No agencies found.</p>
                  </div>
               )}
               {agencies.map((agency) => (
                  <div key={agency.id} className="col-lg-4 col-sm-6">
                     <div className="card-style-nine position-relative z-1 mb-50 lg-mb-30 wow fadeInUp" data-wow-delay="0.1s">
                        <div className="tag bg-white position-absolute text-uppercase">{agency.propertyCount} Listings</div>
                        <div className="logo-wrapper d-flex align-items-center justify-content-center">
                           {agency.logo ? (
                              <img src={agency.logo} alt={agency.name} className="lazy-img" style={{ maxHeight: 80, objectFit: 'contain' }} />
                           ) : (
                              <div className="d-flex align-items-center justify-content-center bg-light" style={{ width: 120, height: 80 }}>
                                 <i className="fa-regular fa-building fs-3 text-muted"></i>
                              </div>
                           )}
                        </div>
                        <div className="text-center pt-35">
                           <h6 className="agency-name">{agency.name}</h6>
                           <ul className="rating style-none d-flex justify-content-center align-items-center">
                              <li><Rating initialValue={agency.rating ?? 0} allowFraction={true} size={16} readonly={true} /></li>
                              <li><span>{agency.rating?.toFixed(1) ?? '—'}</span></li>
                           </ul>
                           <p>{agency.description ?? ''}</p>
                           <Link href={`/agency/${agency.id}`} className="btn-eight w-100 rounded-0 tran3s">View agency</Link>
                        </div>
                     </div>
                  </div>
               ))}
            </div>

            <ReactPaginate
               breakLabel="..."
               nextLabel={<Image src={paginateIcon} alt="" className="ms-2" />}
               onPageChange={handlePageClick}
               pageRangeDisplayed={3}
               pageCount={pagination?.totalPages ?? 1}
               previousLabel={<Image src={paginateIcon} alt="" className="ms-2" />}
               renderOnZeroPageCount={null}
               className="pagination-one square d-flex align-items-center justify-content-center style-none pt-40"
            />
         </div>
      </div>
   )
}

export default AgencyArea
