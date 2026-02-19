"use client"
import { usePricing } from "@/hooks/usePricing";
import Link from "next/link";
import { useState } from "react";

const tab_title: string[] = ["Monthly", "Yearly"];

const PricingOneArea = () => {
   const { plans, isLoading } = usePricing();
   const [activeTab, setActiveTab] = useState(0);

   const filteredPlans = plans.filter((p) => {
      if (activeTab === 0) return p.billingPeriod?.toLowerCase().includes('month') || p.billingPeriod === 'MONTHLY' || !p.billingPeriod;
      return p.billingPeriod?.toLowerCase().includes('year') || p.billingPeriod === 'YEARLY';
   });

   const displayPlans = filteredPlans.length > 0 ? filteredPlans : plans;

   return (
      <div className="pricing-section-one mt-150 xl-mt-100">
         <div className="container">
            <div className="row">
               <div className="col-lg-10 m-auto">
                  <div className="title-one text-center mb-40 lg-mb-30 wow fadeInUp">
                     <h3>Unbeatable prices, no contracts, simple &amp; easy</h3>
                     <p className="fs-24">Try Team plan features for 14 days · No credit card required</p>
                  </div>
               </div>
            </div>

            <div className="pr-table-one">
               <nav className="pricing-nav-one d-flex justify-content-center">
                  <div className="nav nav-tabs" role="tablist">
                     {tab_title.map((tab, index) => (
                        <button key={index} onClick={() => setActiveTab(index)} className={`nav-link ${activeTab === index ? "active" : ""}`} type="button">{tab}</button>
                     ))}
                  </div>
               </nav>
               <div className="discount-text mt-15 text-center">Save 30% on Annual plan</div>

               <div className="dot-bg-wrapper mt-60 lg-mt-40">
                  {isLoading ? (
                     <p className="text-center">Loading pricing plans...</p>
                  ) : (
                     <div className="tab-content">
                        <div className="tab-pane show active">
                           <div className="main-bg d-flex flex-wrap justify-content-end position-relative">
                              <div className="left-panel d-none d-lg-block">
                                 <ul className="style-none">
                                    {(displayPlans[0]?.features ?? []).map((f, i) => (
                                       <li key={i}>{f}</li>
                                    ))}
                                 </ul>
                              </div>
                              {displayPlans.map((plan, index) => (
                                 <div key={plan.id} className={`pr-column-wrapper ${plan.tier === 'GOLD' ? 'active' : ''}`}>
                                    <div className="pr-header text-center">
                                       <div className="plan text-uppercase">{plan.name}</div>
                                       <strong className="price fw-500">
                                          {plan.price === 0 ? 'Free' : `$${plan.price}`}
                                       </strong>
                                       <p className="fs-16">{plan.billingPeriod?.toLowerCase() ?? 'per month'}</p>
                                    </div>
                                    <ul className="style-none text-center">
                                       {plan.features.map((feature, i) => (
                                          <li key={i}>
                                             <span className="fw-500 color-dark">{feature}</span>
                                             <div className="icon d-flex align-items-center justify-content-center rounded-circle">
                                                <i className="fa-regular fa-check"></i>
                                             </div>
                                          </li>
                                       ))}
                                    </ul>
                                    <div className="pr-footer text-center">
                                       <Link href="#" className="btn-twelve sm">
                                          {plan.tier === 'FREE' ? 'Get Started' : 'Subscribe Now'}
                                       </Link>
                                    </div>
                                 </div>
                              ))}
                           </div>
                        </div>
                     </div>
                  )}
               </div>
            </div>
         </div>
      </div>
   )
}

export default PricingOneArea
