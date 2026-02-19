"use client"
import DashboardHeaderTwo from "@/layouts/headers/dashboard/DashboardHeaderTwo"
import { useAccountSettings } from "@/app/dashboard/account-settings/hooks/useAccountSettings"

const PasswordChangeBody = () => {
  const { register, onSubmit, errors, isPending } = useAccountSettings()

  return (
    <div className="dashboard-body">
      <div className="position-relative">
        <DashboardHeaderTwo title="Change Password" />
        <div className="bg-white card-box border-20">
          <form onSubmit={onSubmit}>
            <div className="row">
              <div className="col-12">
                <div className="dash-input-wrapper mb-20">
                  <label htmlFor="currentPassword">Old Password*</label>
                  <input id="currentPassword" type="password" placeholder="Type current password" {...register('currentPassword')} />
                  {errors.currentPassword && <p className="text-danger fs-14 mt-1">{errors.currentPassword.message}</p>}
                </div>
              </div>
              <div className="col-12">
                <div className="dash-input-wrapper mb-20">
                  <label htmlFor="newPassword">New Password*</label>
                  <input id="newPassword" type="password" placeholder="Enter your new password" {...register('newPassword')} />
                  {errors.newPassword && <p className="text-danger fs-14 mt-1">{errors.newPassword.message}</p>}
                </div>
              </div>
            </div>

            <div className="button-group d-inline-flex align-items-center">
              <button type="submit" className="dash-btn-two tran3s" disabled={isPending}>
                {isPending ? 'Saving...' : 'Save & Update'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PasswordChangeBody
