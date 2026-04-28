"use client"
import Image from "next/image"
import Link from "next/link"
import { ChangeEvent, useState } from "react"
import ReactPaginate from "react-paginate"
import NiceSelect from "@/ui/NiceSelect"
import DropdownOne from "@/components/search-dropdown/inner-dropdown/DropdownOne"
import { useListings } from "@/hooks/useListings"

import icon from "@/assets/images/icon/icon_46.svg"
import featureIcon_1 from "@/assets/images/icon/icon_04.svg"
import featureIcon_2 from "@/assets/images/icon/icon_05.svg"
import featureIcon_3 from "@/assets/images/icon/icon_06.svg"

const DEFAULT_MAX_PRICE = 5000000

const ListingOneArea = () => {
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
  const [priceValue, setPriceValue] = useState([0, DEFAULT_MAX_PRICE])

  const { properties, pagination, isLoading, params, setParams, resetParams, setPage } = useListings({ limit: 8 })

  const handleSortChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const map: Record<string, 'newest' | 'price_asc' | 'price_desc' | 'popular'> = {
      newest: 'newest',
      best_seller: 'newest',
      best_match: 'popular',
      price_low: 'price_asc',
      price_high: 'price_desc',
    }
    setParams({ sort: map[e.target.value] ?? 'newest' })
  }

  const handleStatusChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    if (val === 'apartments' || val === 'condos' || val === 'industrial') {
      setParams({ status: 'FOR_RENT' })
    } else {
      setParams({ status: 'FOR_SALE' })
    }
  }

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setParams({ search: e.target.value })
  }

  const handleLocationChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setParams({ city: e.target.value })
  }

  const handleBedroomChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setParams({ bedrooms: Number(e.target.value) })
  }

  const handleBathroomChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setParams({ bathrooms: Number(e.target.value) })
  }

  const handlePriceChange = (val: number[]) => {
    setPriceValue(val)
    setParams({ minPrice: val[0], maxPrice: val[1] })
  }

  const handleAmenityChange = (e: ChangeEvent<HTMLInputElement>) => {
    const amenity = e.target.value
    setSelectedAmenities((prev) => {
      const next = prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
      setParams({ amenities: next.join(',') })
      return next
    })
  }

  const handleResetFilter = () => {
    resetParams()
    setSelectedAmenities([])
    setPriceValue([0, DEFAULT_MAX_PRICE])
  }

  const handlePageClick = (event: { selected: number }) => {
    setPage(event.selected + 1)
  }

  const total = pagination?.totalItems ?? 0
  const totalPages = pagination?.totalPages ?? 0
  const currentPage = params.page ?? 1
  const limit = params.limit ?? 8
  const fromItem = total === 0 ? 0 : (currentPage - 1) * limit + 1
  const toItem = Math.min(currentPage * limit, total)

  return (
    <div className="property-listing-six bg-pink-two pt-110 md-pt-80 pb-150 xl-pb-120 mt-150 xl-mt-120">
      <div className="container container-large">
        <div className="row">
          <div className="col-lg-8">
            <div className="ps-xxl-5">
              <div className="listing-header-filter d-sm-flex justify-content-between align-items-center mb-40 lg-mb-30">
                <div>
                  {isLoading ? (
                    <span>Loading...</span>
                  ) : (
                    <>Showing <span className="color-dark fw-500">{fromItem}–{toItem}</span> of <span className="color-dark fw-500">{total}</span> results</>
                  )}
                </div>
                <div className="d-flex align-items-center xs-mt-20">
                  <div className="short-filter d-flex align-items-center">
                    <div className="fs-16 me-2">Short by:</div>
                    <NiceSelect
                      className="nice-select"
                      options={[
                        { value: "newest", text: "Newest" },
                        { value: "best_seller", text: "Best Seller" },
                        { value: "best_match", text: "Best Match" },
                        { value: "price_low", text: "Price Low" },
                        { value: "price_high", text: "Price High" },
                      ]}
                      defaultCurrent={0}
                      onChange={handleSortChange}
                      name=""
                      placeholder=""
                    />
                  </div>
                  <span
                    className="tran3s layout-change rounded-circle ms-auto ms-sm-3 text-muted"
                    title="List layout"
                    style={{ cursor: 'default' }}
                  >
                    <i className="fa-regular fa-bars"></i>
                  </span>
                </div>
              </div>

              <div className="row gx-xxl-5">
                {isLoading && (
                  [1, 2, 3, 4].map((i) => (
                    <div key={i} className="col-md-6 d-flex mb-50">
                      <div className="listing-card-one border-25 h-100 w-100" style={{ minHeight: 380, background: '#f5f5f5' }} />
                    </div>
                  ))
                )}
                {!isLoading && properties.map((property) => {
                  const isRent = property.status === 'FOR_RENT'
                  const tag = isRent ? 'FOR RENT' : 'FOR SALE'
                  const carouselId = `carousel-list-${property.id}`
                  const images = property.images ?? []

                  return (
                    <div key={property.id} className="col-md-6 d-flex mb-50 wow fadeInUp">
                      <div className="listing-card-one border-25 h-100 w-100">
                        <div className="img-gallery p-15">
                          <div className="position-relative border-25 overflow-hidden">
                            <div className="tag border-25">{tag}</div>
                            <Link href="#" className="fav-btn tran3s"><i className="fa-light fa-heart"></i></Link>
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
                          <div className="address">{property.city}{property.state ? `, ${property.state}` : ''}</div>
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
                {!isLoading && properties.length === 0 && (
                  <div className="col-12 text-center py-5">
                    <p className="fs-20 color-dark">No properties found. Try adjusting your filters.</p>
                  </div>
                )}
              </div>

              <ReactPaginate
                breakLabel="..."
                nextLabel={<Image src={icon} alt="" className="ms-2" />}
                onPageChange={handlePageClick}
                pageRangeDisplayed={totalPages}
                pageCount={totalPages}
                previousLabel={<Image src={icon} alt="" className="ms-2" />}
                renderOnZeroPageCount={null}
                className="pagination-one d-flex align-items-center justify-content-center justify-content-sm-start style-none pt-30"
              />
            </div>
          </div>

          <div className="col-lg-4 order-lg-first">
            <div className="advance-search-panel dot-bg md-mt-80">
              <div className="main-bg">
                <DropdownOne
                  handleSearchChange={handleSearchChange}
                  handleBedroomChange={handleBedroomChange}
                  handleBathroomChange={handleBathroomChange}
                  handlePriceChange={handlePriceChange}
                  maxPrice={DEFAULT_MAX_PRICE}
                  priceValue={priceValue}
                  handleResetFilter={handleResetFilter}
                  selectedAmenities={selectedAmenities}
                  handleAmenityChange={handleAmenityChange}
                  handleLocationChange={handleLocationChange}
                  handleStatusChange={handleStatusChange}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ListingOneArea
