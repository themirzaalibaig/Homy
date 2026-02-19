"use client"
import { useSavedSearches } from "@/app/dashboard/saved-search/hooks/useSavedSearches"
import DashboardHeaderTwo from "@/layouts/headers/dashboard/DashboardHeaderTwo"
import Link from "next/link"

const SavedSearchBody = () => {
   const { savedSearches, isLoading, isError, deleteSavedSearch } = useSavedSearches();

   return (
      <div className="dashboard-body">
         <div className="position-relative">
            <DashboardHeaderTwo title="Saved Search" />
            <h2 className="main-title d-block d-lg-none">Saved Search</h2>

            <div className="bg-white card-box p0 border-20">
               <div className="table-responsive pt-25 pb-25 pe-4 ps-4">
                  <table className="table saved-search-table">
                     <thead>
                        <tr>
                           <th scope="col">Title</th>
                           <th scope="col">Date</th>
                           <th scope="col">Action</th>
                        </tr>
                     </thead>
                     <tbody className="border-0">
                        {isLoading && (
                           <tr><td colSpan={3} className="text-center py-3">Loading...</td></tr>
                        )}
                        {!isLoading && isError && (
                           <tr><td colSpan={3} className="text-center py-3 text-danger">Failed to load saved searches.</td></tr>
                        )}
                        {!isLoading && !isError && savedSearches.length === 0 && (
                           <tr><td colSpan={3} className="text-center py-3">No saved searches yet.</td></tr>
                        )}
                        {savedSearches.map((item) => (
                           <tr key={item.id}>
                              <td>
                                 <Link href="#" className="property-name tran3s color-dark fw-500">
                                    {item.name}
                                 </Link>
                              </td>
                              <td>{new Date(item.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                              <td>
                                 <div className="d-flex justify-content-end btns-group">
                                    <Link href="#"><i className="fa-sharp fa-regular fa-eye" data-bs-toggle="tooltip" title="View"></i></Link>
                                    <button
                                       className="btn-link"
                                       onClick={() => deleteSavedSearch(item.id)}
                                       data-bs-toggle="tooltip"
                                       title="Delete"
                                    >
                                       <i className="fa-regular fa-trash"></i>
                                    </button>
                                 </div>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
         </div>
      </div>
   )
}

export default SavedSearchBody
