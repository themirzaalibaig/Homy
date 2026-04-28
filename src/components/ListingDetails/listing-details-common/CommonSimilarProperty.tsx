"use client"
import Image from "next/image"
import Link from "next/link"
import Fancybox from "@/components/common/Fancybox"
import Slider from "react-slick"
import property_data from "@/data/home-data/PropertyData"

interface SimilarPropertyItem {
  id: string
  title: string
  slug: string
  price: number
  city: string
  bedrooms: number
  bathrooms: number
  images: Array<{ url: string; alt: string | null; order: number }>
  category: { id: string; name: string; slug: string }
}

interface CommonSimilarPropertyProps {
  similarProperties?: SimilarPropertyItem[]
}

const setting = {
  dots: true,
  arrows: false,
  centerPadding: '0px',
  slidesToShow: 3,
  slidesToScroll: 2,
  autoplay: true,
  autoplaySpeed: 3000,
  responsive: [
    { breakpoint: 1400, settings: { slidesToShow: 2 } },
    { breakpoint: 1200, settings: { slidesToShow: 3 } },
    { breakpoint: 992, settings: { slidesToShow: 2 } },
    { breakpoint: 768, settings: { slidesToShow: 1 } },
  ],
}

const CommonSimilarProperty = ({ similarProperties }: CommonSimilarPropertyProps) => {
  // Use API data if available, otherwise fall back to static data
  const useApiData = similarProperties && similarProperties.length > 0

  return (
    <div className="similar-property">
      <h4 className="mb-40">Similar Homes You May Like</h4>
      <Slider {...setting} className="similar-listing-slider-one">
        {useApiData ? (
          similarProperties.map((property) => {
            const thumb = property.images[0]?.url ?? null
            return (
              <div key={property.id} className="item">
                <div className="listing-card-one shadow4 style-three border-30 mb-50">
                  <div className="img-gallery p-15">
                    <div className="position-relative border-20 overflow-hidden">
                      <div className="tag bg-white text-dark fw-500 border-20">{property.category.name}</div>
                      {thumb ? (
                        <Image
                          src={thumb}
                          width={400}
                          height={280}
                          className="w-100 border-20"
                          alt={property.title}
                          style={{ height: '200px', objectFit: 'cover' }}
                        />
                      ) : (
                        <div style={{ height: '200px', background: '#e9ecef' }} className="border-20" />
                      )}
                      <Link href={`/listings/${property.slug}`} className="btn-four inverse rounded-circle position-absolute">
                        <i className="bi bi-arrow-up-right"></i>
                      </Link>
                    </div>
                  </div>
                  <div className="property-info pe-4 ps-4">
                    <Link href={`/listings/${property.slug}`} className="title tran3s">{property.title}</Link>
                    <div className="address m0 pb-5">{property.city}</div>
                    <div className="pl-footer m0 d-flex align-items-center justify-content-between">
                      <strong className="price fw-500 color-dark">${property.price.toLocaleString()}</strong>
                      <ul className="style-none d-flex action-icons">
                        <li><Link href="#"><i className="fa-light fa-heart"></i></Link></li>
                        <li><Link href="#"><i className="fa-light fa-bookmark"></i></Link></li>
                        <li><Link href="#"><i className="fa-light fa-circle-plus"></i></Link></li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          property_data.filter((items) => items.page === "home_3_property_2").map((item) => (
            <div key={item.id} className="item">
              <div className="listing-card-one shadow4 style-three border-30 mb-50">
                <div className="img-gallery p-15">
                  <div className="position-relative border-20 overflow-hidden">
                    <div className="tag bg-white text-dark fw-500 border-20">{item.tag}</div>
                    <Image src={item.thumb ? item.thumb : ""} className="w-100 border-20" alt="..." />
                    <Link href="/listings" className="btn-four inverse rounded-circle position-absolute">
                      <i className="bi bi-arrow-up-right"></i>
                    </Link>
                    <div className="img-slider-btn">
                      {item.carousel} <i className="fa-regular fa-image"></i>
                      <Fancybox options={{ Carousel: { infinite: true } }}>
                        {item.carousel_thumb.map((thumb: any, index: any) => (
                          <a key={index} className="d-block" data-fancybox="gallery2" href={`/assets/images/listing/img_large_0${thumb.id}.jpg`}></a>
                        ))}
                      </Fancybox>
                    </div>
                  </div>
                </div>
                <div className="property-info pe-4 ps-4">
                  <Link href="/listings" className="title tran3s">{item.title}</Link>
                  <div className="address m0 pb-5">{item.address}</div>
                  <div className="pl-footer m0 d-flex align-items-center justify-content-between">
                    <strong className="price fw-500 color-dark">${item.price}</strong>
                    <ul className="style-none d-flex action-icons">
                      <li><Link href="#"><i className="fa-light fa-heart"></i></Link></li>
                      <li><Link href="#"><i className="fa-light fa-bookmark"></i></Link></li>
                      <li><Link href="#"><i className="fa-light fa-circle-plus"></i></Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </Slider>
    </div>
  )
}

export default CommonSimilarProperty
