"use client"
import DashboardHeaderTwo from "@/layouts/headers/dashboard/DashboardHeaderTwo"
import Link from "next/link"
import { useProfile } from "@/app/dashboard/profile/hooks/useProfile"

const AccountSettingBody = () => {
   const { user, register, onSubmit, isLoading, isSaving, formState: { errors } } = useProfile()

   return (
      <div className="dashboard-body">
         <div className="position-relative">
            <DashboardHeaderTwo title="Account Settings" />
            <h2 className="main-title d-block d-lg-none">Account Settings</h2>
            <div className="bg-white card-box border-20">
               <h4 className="dash-title-three">Edit & Update</h4>
               <form onSubmit={onSubmit}>
                  <div className="row">
                     <div className="col-lg-12">
                        <div className="dash-input-wrapper mb-20">
                           <label htmlFor="name">Full Name</label>
                           <input id="name" type="text" placeholder="Your full name" {...register('name')} />
                           {errors.name && <p className="text-danger fs-14 mt-1">{errors.name.message}</p>}
                        </div>
                     </div>
                     <div className="col-12">
                        <div className="dash-input-wrapper mb-20">
                           <label>Email</label>
                           <input type="email" value={user?.email ?? ''} readOnly className="bg-light" />
                        </div>
                     </div>
                     <div className="col-12">
                        <div className="dash-input-wrapper mb-20">
                           <label htmlFor="phone">Phone Number</label>
                           <input id="phone" type="tel" placeholder="+1 800 000 0000" {...register('phone')} />
                        </div>
                     </div>
                     <div className="col-12">
                        <div className="dash-input-wrapper mb-20">
                           <label>Password</label>
                           <input type="password" readOnly value="••••••••" className="bg-light" />
                           <div className="info-text d-sm-flex align-items-center justify-content-between mt-5">
                              <p className="m0">Want to change the password?
                                 <Link href="/dashboard/account-settings/password-change">Click here</Link></p>
                              <Link href="/dashboard/account-settings/password-change" className="chng-pass">Change Password</Link>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="button-group d-inline-flex align-items-center mt-30">
                     <button type="submit" className="dash-btn-two tran3s me-3" disabled={isSaving || isLoading}>
                        {isSaving ? 'Saving...' : 'Save'}
                     </button>
                     <button type="button" className="dash-cancel-btn tran3s">Cancel</button>
                  </div>
               </form>
            </div>
         </div>
      </div>
   )
}

export default AccountSettingBody
