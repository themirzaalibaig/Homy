"use client"
import NiceSelect from "@/ui/NiceSelect"
import MediaGallery from "./MediaGallery"
import Review from "@/components/inner-pages/agency/agency-details/Review"
import Sidebar from "./Sidebar"
import CommonBanner from "../listing-details-common/CommonBanner"
import CommonPropertyOverview from "../listing-details-common/CommonPropertyOverview"
import CommonPropertyFeatureList from "../listing-details-common/CommonPropertyFeatureList"
import CommonAmenities from "../listing-details-common/CommonAmenities"
import CommonPropertyVideoTour from "../listing-details-common/CommonPropertyVideoTour"
import CommonPropertyFloorPlan from "../listing-details-common/CommonPropertyFloorPlan"
import CommonNearbyList from "../listing-details-common/CommonNearbyList"
import CommonSimilarProperty from "../listing-details-common/CommonSimilarProperty"
import CommonProPertyScore from "../listing-details-common/CommonProPertyScore"
import CommonLocation from "../listing-details-common/CommonLocation"
import CommonReviewForm from "../listing-details-common/CommonReviewForm"
import { usePropertyDetail } from "@/hooks/usePropertyDetail"

interface Props {
  slug?: string
}

const ListingDetailsOneArea = ({ slug }: Props) => {
  const { property, isLoading, similarProperties, reviews } = usePropertyDetail(slug ?? '')

  const selectHandler = () => {}

  if (!slug) {
    return (
      <div className="listing-details-one theme-details-one bg-pink pt-180 lg-pt-150 pb-150 xl-pb-120">
        <div className="container text-center py-5">
          <p className="fs-20 color-dark mb-3">Select a property from the listings to view details.</p>
          <a href="/listings" className="btn-two">Browse listings</a>
        </div>
      </div>
    )
  }

  if (slug && isLoading) {
    return (
      <div className="listing-details-one theme-details-one bg-pink pt-180 lg-pt-150 pb-150 xl-pb-120">
        <div className="container">
          <div className="text-center py-5">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 fs-20 color-dark">Loading property details...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="listing-details-one theme-details-one bg-pink pt-180 lg-pt-150 pb-150 xl-pb-120">
      <div className="container">
        <CommonBanner
          title={property?.title}
          address={property?.address ?? undefined}
          city={property?.city}
          country={property?.country}
          price={property?.price}
          priceText={property?.priceText}
          status={property?.status}
        />
        <MediaGallery images={property?.images} />
        <div className="property-feature-list bg-white shadow4 border-20 p-40 mt-50 mb-60">
          <h4 className="sub-title-one mb-40 lg-mb-20">Property Overview</h4>
          <CommonPropertyOverview
            sqft={property?.sqft}
            bedrooms={property?.bedrooms}
            bathrooms={property?.bathrooms}
            kitchens={property?.kitchens}
            type={property?.type}
          />
        </div>
        <div className="row">
          <div className="col-xl-8">
            <div className="property-overview mb-50 bg-white shadow4 border-20 p-40">
              <h4 className="mb-20">Overview</h4>
              <p className="fs-20 lh-lg">
                {property?.description ?? "Lorem ipsum dolor sit amet consectetur. Et velit varius ipsum tempor vel dignissim tincidunt. Aliquam accumsan laoreet ultricies tincidunt faucibus fames augue in sociis. Nisl enim integer neque nec."}
              </p>
            </div>
            <div className="property-feature-accordion bg-white shadow4 border-20 p-40 mb-50">
              <h4 className="mb-20">Property Features</h4>
              <p className="fs-20 lh-lg">Risk management and compliance, when approached strategically, have the potential to go beyond mitigating threats.</p>
              <div className="accordion-style-two mt-45">
                <CommonPropertyFeatureList />
              </div>
            </div>
            <div className="property-amenities bg-white shadow4 border-20 p-40 mb-50">
              <CommonAmenities amenities={property?.amenities} />
            </div>
            <div className="property-video-tour mb-50">
              <CommonPropertyVideoTour />
            </div>
            <CommonPropertyFloorPlan style={false} />
            <div className="property-nearby bg-white shadow4 border-20 p-40 mb-50">
              <CommonNearbyList />
            </div>
            <CommonSimilarProperty similarProperties={similarProperties} />
            <div className="property-score bg-white shadow4 border-20 p-40 mb-50">
              <CommonProPertyScore />
            </div>
            <div className="property-location mb-50">
              <CommonLocation />
            </div>

            <div className="review-panel-one bg-white shadow4 border-20 p-40 mb-50">
              <div className="position-relative z-1">
                <div className="d-sm-flex justify-content-between align-items-center mb-10">
                  <h4 className="m0 xs-pb-30">Reviews</h4>
                  <NiceSelect
                    className="nice-select"
                    options={[
                      { value: "01", text: "Newest" },
                      { value: "02", text: "Best Seller" },
                      { value: "03", text: "Best Match" },
                    ]}
                    defaultCurrent={0}
                    onChange={selectHandler}
                    name=""
                    placeholder=""
                  />
                </div>
                <Review style={true} />
              </div>
            </div>
            <div className="review-form bg-white shadow4 border-20 p-40">
              <CommonReviewForm />
            </div>
          </div>
          <Sidebar />
        </div>
      </div>
    </div>
  )
}

export default ListingDetailsOneArea
