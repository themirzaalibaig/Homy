"use client"
import Image from "next/image"
import Link from "next/link"
import { useUserProperties } from "@/app/dashboard/properties-list/hooks/useUserProperties"

import icon_1 from "@/assets/images/dashboard/icon/icon_18.svg";
import icon_2 from "@/assets/images/dashboard/icon/icon_19.svg";
import icon_3 from "@/assets/images/dashboard/icon/icon_20.svg";
import icon_4 from "@/assets/images/dashboard/icon/icon_21.svg";

const PropertyTableBody = () => {
   const { properties, isLoading, isError, deleteProperty } = useUserProperties();

   if (isLoading) {
      return (
         <tbody>
            <tr><td colSpan={5} className="text-center py-4">Loading properties...</td></tr>
         </tbody>
      );
   }

   if (isError) {
      return (
         <tbody>
            <tr><td colSpan={5} className="text-center py-4 text-danger">Failed to load properties.</td></tr>
         </tbody>
      );
   }

   if (properties.length === 0) {
      return (
         <tbody>
            <tr><td colSpan={5} className="text-center py-4">No properties found.</td></tr>
         </tbody>
      );
   }

   return (
      <tbody className="border-0">
         {properties.map((item) => (
            <tr key={item.id}>
               <td>
                  <div className="d-lg-flex align-items-center position-relative">
                     {item.images[0]?.url ? (
                        <img src={item.images[0].url} alt={item.title} className="p-img" style={{ objectFit: 'cover' }} />
                     ) : (
                        <div className="p-img bg-secondary d-flex align-items-center justify-content-center">
                           <i className="fa-regular fa-image text-white"></i>
                        </div>
                     )}
                     <div className="ps-lg-4 md-pt-10">
                        <Link href={`/listings/${item.slug}`} className="property-name tran3s color-dark fw-500 fs-20 stretched-link">{item.title}</Link>
                        <div className="address">{item.address ?? item.city}</div>
                        <strong className="price color-dark">${item.price.toLocaleString()}</strong>
                     </div>
                  </div>
               </td>
               <td>{new Date(item.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
               <td>{item.viewCount}</td>
               <td>
                  <div className={`property-status ${item.status === 'FOR_RENT' ? 'pending' : ''}`}>
                     {item.status.replace('_', ' ')}
                  </div>
               </td>
               <td>
                  <div className="action-dots float-end">
                     <button className="action-btn dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <span></span>
                     </button>
                     <ul className="dropdown-menu dropdown-menu-end">
                        <li><Link className="dropdown-item" href={`/listings/${item.slug}`}><Image src={icon_1} alt="" className="lazy-img" /> View</Link></li>
                        <li><Link className="dropdown-item" href="#"><Image src={icon_2} alt="" className="lazy-img" /> Share</Link></li>
                        <li><Link className="dropdown-item" href={`/dashboard/add-property`}><Image src={icon_3} alt="" className="lazy-img" /> Edit</Link></li>
                        <li>
                           <button
                              className="dropdown-item"
                              onClick={() => deleteProperty(item.id)}
                           >
                              <Image src={icon_4} alt="" className="lazy-img" /> Delete
                           </button>
                        </li>
                     </ul>
                  </div>
               </td>
            </tr>
         ))}
      </tbody>
   )
}

export default PropertyTableBody
