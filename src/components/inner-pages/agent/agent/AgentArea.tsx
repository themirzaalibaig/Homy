"use client"
import { useAgents } from "@/hooks/useAgents";
import NiceSelect from "@/ui/NiceSelect";
import Image from "next/image";
import Link from "next/link";
import ReactPaginate from 'react-paginate';

const AgentArea = () => {
   const { agents, pagination, isLoading, isError, params, setParams } = useAgents();

   const handlePageClick = (event: any) => {
      setParams({ ...params, page: event.selected + 1 });
   };

   const selectHandler = (e: any) => { };

   if (isLoading) {
      return (
         <div className="agent-section-two mt-130 xl-mt-100 mb-150 xl-mb-100">
            <div className="container"><p>Loading agents...</p></div>
         </div>
      );
   }

   if (isError) {
      return (
         <div className="agent-section-two mt-130 xl-mt-100 mb-150 xl-mb-100">
            <div className="container"><p>Failed to load agents. Please try again later.</p></div>
         </div>
      );
   }

   const total = pagination?.totalItems ?? agents.length;
   const start = total === 0 ? 0 : ((params.page ?? 1) - 1) * (params.limit ?? 12) + 1;
   const end = Math.min(start + agents.length - 1, total);

   return (
      <div className="agent-section-two mt-130 xl-mt-100 mb-150 xl-mb-100">
         <div className="container">
            <div className="listing-header-filter d-sm-flex justify-content-between align-items-center mb-50 lg-mb-40">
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

            <div className="row align-items-center">
               {agents.length === 0 && (
                  <div className="col-12 text-center py-5">
                     <p>No agents found.</p>
                  </div>
               )}
               {agents.map((agent) => (
                  <div key={agent.id} className="col-xl-3 col-md-4 col-sm-6">
                     <div className="agent-card-two position-relative z-1 mb-50 wow fadeInUp">
                        <div className="media bg-dark position-relative overflow-hidden">
                           <div className="tag bg-white position-absolute text-uppercase">{agent.propertyCount} Listings</div>
                           {agent.user.avatar ? (
                              <img src={agent.user.avatar} alt={agent.user.name} className="lazy-img agent-img w-100 tran5s" style={{ objectFit: 'cover', minHeight: 200 }} />
                           ) : (
                              <div className="lazy-img agent-img w-100 tran5s d-flex align-items-center justify-content-center bg-secondary" style={{ minHeight: 200 }}>
                                 <i className="fa-regular fa-user fs-1 text-white"></i>
                              </div>
                           )}
                        </div>
                        <div className="text-center pt-30">
                           <h6 className="name"><Link href={`/agent/${agent.id}`} className="stretched-link">{agent.user.name}</Link></h6>
                           <div className="designation">{agent.agency?.name ?? 'Agent'}</div>
                        </div>
                     </div>
                  </div>
               ))}
            </div>

            <div className="pt-30 xs-pt-10 text-center">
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

export default AgentArea
