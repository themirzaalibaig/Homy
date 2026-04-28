"use client"
import Image from "next/image"
import Link from "next/link"
import { useHomepage } from "@/hooks/useHomepage"

import titleShape from "@/assets/images/shape/title_shape_03.svg"
import featureIcon_1 from "@/assets/images/icon/icon_04.svg"
import featureIcon_2 from "@/assets/images/icon/icon_05.svg"
import featureIcon_3 from "@/assets/images/icon/icon_06.svg"

const Property = () => {
  const { featuredProperties, isLoading } = useHomepage()

  return (
    <div className="property-listing-one bg-pink-two mt-150 xl-mt-120 pt-140 xl-pt-120 lg-pt-80 pb-180 xl-pb-120 lg-pb-100">
      <div className="container">
        <div className="position-relative">
          <div className="title-one text-center text-lg-start mb-45 xl-mb-30 lg-mb-20 wow fadeInUp">
            <h3>New <span>Listings <Image src={titleShape} alt="" className="lazy-img" /></span></h3>
            <p className="fs-22 mt-xs">Explore latest & featured properties for sale.</p>
          </div>

          {isLoading && (
            <div className="row gx-xxl-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="col-lg-4 col-md-6 d-flex mt-40">
                  <div className="listing-card-one border-25 h-100 w-100" style={{ minHeight: 400, background: '#f5f5f5' }} />
                </div>
              ))}
            </div>
          )}

          {!isLoading && (
            <div className="row gx-xxl-5">
              {featuredProperties.map((property) => {
                const isRent = property.status === 'FOR_RENT'
                const tag = isRent ? 'FOR RENT' : 'FOR SALE'
                const carouselId = `carousel-home-${property.id}`
                const images = property.images ?? []

                return (
                  <div key={property.id} className="col-lg-4 col-md-6 d-flex mt-40 wow fadeInUp">
                    <div className="listing-card-one border-25 h-100 w-100">
                      <div className="img-gallery p-15">
                        <div className="position-relative border-25 overflow-hidden">
                          <div className="tag border-25">{tag}</div>
                          <div id={carouselId} className="carousel slide">
                            <div className="carousel-indicators">
                              {images.slice(0, 3).map((_, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  data-bs-target={`#${carouselId}`}
                                  data-bs-slide-to={String(i)}
                                  className={i === 0 ? "active" : ""}
                                  aria-current={i === 0 ? "true" : undefined}
                                  aria-label={`Slide ${i + 1}`}
                                />
                              ))}
                            </div>
                            <div className="carousel-inner">
                              {images.length > 0 ? (
                                images.slice(0, 3).map((img, i) => (
                                  <div key={i} className={`carousel-item ${i === 0 ? 'active' : ''}`} data-bs-interval="1000000">
                                    <Link href={`/listings/${property.slug}`} className="d-block">
                                      <Image
                                        src={img.url}
                                        width={600}
                                        height={400}
                                        className="w-100"
                                        alt={img.alt ?? property.title}
                                        style={{ height: '220px', objectFit: 'cover' }}
                                      />
                                    </Link>
                                  </div>
                                ))
                              ) : (
                                <div className="carousel-item active">
                                  <Link href={`/listings/${property.slug}`} className="d-block">
                                    <div style={{ height: '220px', background: '#e9ecef', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#adb5bd' }}>
                                      No Image
                                    </div>
                                  </Link>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="property-info p-25">
                        <Link href={`/listings/${property.slug}`} className="title tran3s">{property.title}</Link>
                        <div className="address">{property.city}, {property.country}</div>
                        <ul className="style-none feature d-flex flex-wrap align-items-center justify-content-between">
                          <li className="d-flex align-items-center">
                            <Image src={featureIcon_1} alt="" className="lazy-img icon me-2" />
                            <span className="fs-16">{property.sqft} sqft</span>
                          </li>
                          <li className="d-flex align-items-center">
                            <Image src={featureIcon_2} alt="" className="lazy-img icon me-2" />
                            <span className="fs-16">{property.bedrooms} bed</span>
                          </li>
                          <li className="d-flex align-items-center">
                            <Image src={featureIcon_3} alt="" className="lazy-img icon me-2" />
                            <span className="fs-16">{property.bathrooms} bath</span>
                          </li>
                        </ul>
                        <div className="pl-footer top-border d-flex align-items-center justify-content-between">
                          <strong className="price fw-500 color-dark">
                            ${property.price.toLocaleString()}{property.priceText && <>/<sub>{property.priceText}</sub></>}
                          </strong>
                          <Link href={`/listings/${property.slug}`} className="btn-four rounded-circle">
                            <i className="bi bi-arrow-up-right"></i>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Property
