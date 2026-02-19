"use client"
import { useState, useRef } from "react"
import DashboardHeaderTwo from "@/layouts/headers/dashboard/DashboardHeaderTwo"
import Link from "next/link"
import { useAddProperty } from "@/app/dashboard/add-property/hooks/useAddProperty"

const AddPropertyBody = () => {
   const {
      register,
      setValue,
      handleSubmit,
      submitProperty,
      uploadImage,
      isSubmitting,
      isUploading,
      validationErrors,
      formState: { errors },
   } = useAddProperty()

   const [uploadedImages, setUploadedImages] = useState<Array<{ url: string; publicId: string; name: string }>>([])
   const fileInputRef = useRef<HTMLInputElement>(null)

   const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? [])
      if (!files.length) return
      const results = await Promise.all(files.map((f) => uploadImage(f)))
      const next = [...uploadedImages, ...results.map((r, i) => ({ ...r, name: files[i].name }))]
      setUploadedImages(next)
      setValue('images', next.map((img, idx) => ({ url: img.url, publicId: img.publicId, order: idx })))
      if (fileInputRef.current) fileInputRef.current.value = ''
   }

   const removeImage = (idx: number) => {
      const next = uploadedImages.filter((_, i) => i !== idx)
      setUploadedImages(next)
      setValue('images', next.map((img, i) => ({ url: img.url, publicId: img.publicId, order: i })))
   }

   return (
      <div className="dashboard-body">
         <div className="position-relative">
            <DashboardHeaderTwo title="Add New Property" />
            <h2 className="main-title d-block d-lg-none">Add New Property</h2>

            {validationErrors && validationErrors.length > 0 && (
               <div className="alert alert-danger mt-20">
                  {validationErrors.map((e, i) => <p key={i} className="m0">{e.message}</p>)}
               </div>
            )}

            <form onSubmit={submitProperty}>
               {/* Overview */}
               <div className="bg-white card-box border-20">
                  <h4 className="dash-title-three">Overview</h4>
                  <div className="dash-input-wrapper mb-30">
                     <label htmlFor="title">Property Title*</label>
                     <input id="title" type="text" placeholder="Your Property Name" {...register('title')} />
                     {errors.title && <p className="text-danger fs-14 mt-1">{errors.title.message}</p>}
                  </div>
                  <div className="dash-input-wrapper mb-30">
                     <label htmlFor="description">Description</label>
                     <textarea id="description" className="size-lg" placeholder="Write about property..." {...register('description')}></textarea>
                  </div>
                  <div className="row align-items-end">
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="status">Listed In*</label>
                           <select id="status" className="form-select" {...register('status')}>
                              <option value="FOR_SALE">For Sale</option>
                              <option value="FOR_RENT">For Rent</option>
                           </select>
                           {errors.status && <p className="text-danger fs-14 mt-1">{errors.status.message}</p>}
                        </div>
                     </div>
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="type">Type*</label>
                           <select id="type" className="form-select" {...register('type')}>
                              <option value="Apartment">Apartment</option>
                              <option value="House">House</option>
                              <option value="Condo">Condo</option>
                              <option value="Villa">Villa</option>
                              <option value="Commercial">Commercial</option>
                           </select>
                           {errors.type && <p className="text-danger fs-14 mt-1">{errors.type.message}</p>}
                        </div>
                     </div>
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="price">Price*</label>
                           <input id="price" type="number" min="0" placeholder="0" {...register('price', { valueAsNumber: true })} />
                           {errors.price && <p className="text-danger fs-14 mt-1">{errors.price.message}</p>}
                        </div>
                     </div>
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="categoryId">Category ID*</label>
                           <input id="categoryId" type="text" placeholder="Category UUID" {...register('categoryId')} />
                           {errors.categoryId && <p className="text-danger fs-14 mt-1">{errors.categoryId.message}</p>}
                        </div>
                     </div>
                  </div>
               </div>

               {/* Listing Details */}
               <div className="bg-white card-box border-20 mt-40">
                  <h4 className="dash-title-three">Listing Details</h4>
                  <div className="row align-items-end">
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="sqft">Size in sqft*</label>
                           <input id="sqft" type="number" min="0" placeholder="Ex: 3210" {...register('sqft', { valueAsNumber: true })} />
                           {errors.sqft && <p className="text-danger fs-14 mt-1">{errors.sqft.message}</p>}
                        </div>
                     </div>
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="bedrooms">Bedrooms*</label>
                           <input id="bedrooms" type="number" min="0" placeholder="0" {...register('bedrooms', { valueAsNumber: true })} />
                           {errors.bedrooms && <p className="text-danger fs-14 mt-1">{errors.bedrooms.message}</p>}
                        </div>
                     </div>
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="bathrooms">Bathrooms*</label>
                           <input id="bathrooms" type="number" min="0" placeholder="0" {...register('bathrooms', { valueAsNumber: true })} />
                           {errors.bathrooms && <p className="text-danger fs-14 mt-1">{errors.bathrooms.message}</p>}
                        </div>
                     </div>
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="kitchens">Kitchens</label>
                           <input id="kitchens" type="number" min="0" placeholder="0" {...register('kitchens', { valueAsNumber: true })} />
                        </div>
                     </div>
                  </div>
               </div>

               {/* Photo Upload */}
               <div className="bg-white card-box border-20 mt-40">
                  <h4 className="dash-title-three">Photo Attachment</h4>
                  <div className="dash-input-wrapper mb-20">
                     <label>File Attachment</label>
                     {uploadedImages.map((img, idx) => (
                        <div key={idx} className="attached-file d-flex align-items-center justify-content-between mb-15">
                           <span>{img.name}</span>
                           <button type="button" className="remove-btn" onClick={() => removeImage(idx)}>
                              <i className="bi bi-x"></i>
                           </button>
                        </div>
                     ))}
                  </div>
                  <div className="dash-btn-one d-inline-block position-relative me-3">
                     <i className="bi bi-plus"></i>
                     {isUploading ? 'Uploading...' : 'Upload File'}
                     <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileChange}
                        disabled={isUploading}
                     />
                  </div>
                  <small>Upload file .jpg, .png</small>
               </div>

               {/* Address & Location */}
               <div className="bg-white card-box border-20 mt-40">
                  <h4 className="dash-title-three">Address & Location</h4>
                  <div className="row">
                     <div className="col-12">
                        <div className="dash-input-wrapper mb-25">
                           <label htmlFor="address">Address</label>
                           <input id="address" type="text" placeholder="19 Yawkey Way" {...register('address')} />
                        </div>
                     </div>
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-25">
                           <label htmlFor="city">City*</label>
                           <input id="city" type="text" placeholder="City" {...register('city')} />
                           {errors.city && <p className="text-danger fs-14 mt-1">{errors.city.message}</p>}
                        </div>
                     </div>
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-25">
                           <label htmlFor="state">State</label>
                           <input id="state" type="text" placeholder="State" {...register('state')} />
                        </div>
                     </div>
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-25">
                           <label htmlFor="country">Country</label>
                           <input id="country" type="text" placeholder="US" {...register('country')} />
                        </div>
                     </div>
                     <div className="col-md-6">
                        <div className="dash-input-wrapper mb-25">
                           <label htmlFor="zipCode">Zip Code</label>
                           <input id="zipCode" type="text" placeholder="10001" {...register('zipCode')} />
                        </div>
                     </div>
                  </div>
               </div>

               <div className="button-group d-inline-flex align-items-center mt-30">
                  <button type="submit" className="dash-btn-two tran3s me-3" disabled={isSubmitting || isUploading}>
                     {isSubmitting ? 'Submitting...' : 'Submit Property'}
                  </button>
                  <Link href="/dashboard/properties-list" className="dash-cancel-btn tran3s">Cancel</Link>
               </div>
            </form>
         </div>
      </div>
   )
}

export default AddPropertyBody
