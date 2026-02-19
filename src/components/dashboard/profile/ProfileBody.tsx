"use client"
import DashboardHeaderTwo from "@/layouts/headers/dashboard/DashboardHeaderTwo"
import SocialMediaLink from "./SocialMediaLink"
import { useProfile } from "@/app/dashboard/profile/hooks/useProfile"

const ProfileBody = () => {
   const { user, register, onSubmit, isLoading, isSaving, formState: { errors } } = useProfile()

   if (isLoading) return <p className="text-center py-4">Loading profile...</p>

   return (
      <div className="dashboard-body">
         <div className="position-relative">
            <DashboardHeaderTwo title="Profile" />
            <h2 className="main-title d-block d-lg-none">Profile</h2>

            <form onSubmit={onSubmit}>
               <div className="bg-white card-box border-20">
                  <div className="user-avatar-setting d-flex align-items-center mb-30">
                     {user?.avatar ? (
                        <img src={user.avatar} alt={user.name} className="lazy-img user-img rounded-circle" style={{ width: '80px', height: '80px', objectFit: 'cover' }} />
                     ) : (
                        <div className="rounded-circle d-flex align-items-center justify-content-center bg-secondary" style={{ width: '80px', height: '80px' }}>
                           <i className="fa-regular fa-user text-white fs-24"></i>
                        </div>
                     )}
                     <div className="upload-btn position-relative tran3s ms-4 me-3">
                        Upload new photo
                        <input type="file" id="uploadImg" name="uploadImg" placeholder="" />
                     </div>
                     <button type="button" className="delete-btn tran3s">Delete</button>
                  </div>

                  <div className="row">
                     <div className="col-12">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="name">Full Name*</label>
                           <input id="name" type="text" placeholder="Your full name" {...register('name')} />
                           {errors.name && <p className="text-danger fs-14 mt-1">{errors.name.message}</p>}
                        </div>
                     </div>
                     <div className="col-sm-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="phone">Phone Number</label>
                           <input id="phone" type="tel" placeholder="+1 800 000 0000" {...register('phone')} />
                        </div>
                     </div>
                     <div className="col-sm-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="address">Address</label>
                           <input id="address" type="text" placeholder="Your address" {...register('address')} />
                        </div>
                     </div>
                     <div className="col-sm-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="city">City</label>
                           <input id="city" type="text" placeholder="Your city" {...register('city')} />
                        </div>
                     </div>
                     <div className="col-sm-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="country">Country</label>
                           <input id="country" type="text" placeholder="Your country" {...register('country')} />
                        </div>
                     </div>
                     <div className="col-sm-6">
                        <div className="dash-input-wrapper mb-30">
                           <label htmlFor="zipCode">Zip Code</label>
                           <input id="zipCode" type="text" placeholder="Zip code" {...register('zipCode')} />
                        </div>
                     </div>
                     <div className="col-12">
                        <div className="dash-input-wrapper">
                           <label htmlFor="bio">About</label>
                           <textarea id="bio" className="size-lg" placeholder="Brief description for your profile..." {...register('bio')}></textarea>
                        </div>
                     </div>
                  </div>
               </div>
               <SocialMediaLink />

               <div className="button-group d-inline-flex align-items-center mt-30">
                  <button type="submit" className="dash-btn-two tran3s me-3" disabled={isSaving}>
                     {isSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button type="button" className="dash-cancel-btn tran3s">Cancel</button>
               </div>
            </form>
         </div>
      </div>
   )
}

export default ProfileBody
