"use client"
import { useMembership } from "@/app/dashboard/membership/hooks/useMembership"
import Link from "next/link"

const Pricing = () => {
   const { plans, subscription, isLoading, subscribe } = useMembership();

   if (isLoading) {
      return <p className="text-center py-4">Loading plans...</p>;
   }

   return (
      <div className="pricing-section-two">
         <div className="wrapper">
            <div className="row gx-xxl-5">
               {plans.map((plan) => {
                  const isCurrent = subscription?.plan?.id === plan.id;
                  return (
                     <div key={plan.id} className="col-xl-4 col-lg-6">
                        <div className={`pr-column-wrapper bg-white rounded-5 ${isCurrent ? 'active' : 'border-0'} mt-30`}>
                           <div className="pr-header text-center mb-55">
                              <div className="plan fw-500 text-uppercase color-dark">{plan.name}</div>
                              <strong className="price fw-500">
                                 {plan.price === 0 ? '0' : `$${plan.price}`}
                              </strong>
                              <p className="fs-24">{plan.billingPeriod?.toLowerCase() ?? 'per month'}</p>
                           </div>
                           <ul className="style-none text-center">
                              {plan.features.map((feature, i) => (
                                 <li key={i}>{feature}</li>
                              ))}
                           </ul>
                           <div className="pr-footer text-center mt-60">
                              {isCurrent ? (
                                 <span className="btn-twelve w-100 sm">Current Plan</span>
                              ) : (
                                 <button
                                    className="btn-twelve w-100 sm"
                                    onClick={() => subscribe(plan.id)}
                                 >
                                    Choose Plan
                                 </button>
                              )}
                           </div>
                        </div>
                     </div>
                  );
               })}
            </div>
         </div>
      </div>
   )
}

export default Pricing
