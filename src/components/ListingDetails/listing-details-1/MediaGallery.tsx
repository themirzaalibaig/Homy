import Image, { StaticImageData } from "next/image";
import Fancybox from "@/components/common/Fancybox";

import bigCarousel_1 from "@/assets/images/listing/img_43.jpg"
import bigCarousel_2 from "@/assets/images/listing/img_44.jpg"
import bigCarousel_3 from "@/assets/images/listing/img_45.jpg"
import bigCarousel_4 from "@/assets/images/listing/img_46.jpg"

import smallCarousel_1 from "@/assets/images/listing/img_43_s.jpg"
import smallCarousel_2 from "@/assets/images/listing/img_44_s.jpg"
import smallCarousel_3 from "@/assets/images/listing/img_45_s.jpg"
import smallCarousel_4 from "@/assets/images/listing/img_46_s.jpg"

const staticGallery = {
  big: [bigCarousel_1, bigCarousel_2, bigCarousel_3, bigCarousel_4] as StaticImageData[],
  small: [smallCarousel_1, smallCarousel_2, smallCarousel_3, smallCarousel_4] as StaticImageData[],
}

interface ApiImage {
  url: string
  alt: string | null
  order: number
}

interface MediaGalleryProps {
  style?: boolean
  images?: ApiImage[]
}

const MediaGallery = ({ style, images }: MediaGalleryProps) => {
  const useApiImages = images && images.length > 0
  const sortedImages = useApiImages ? [...images].sort((a, b) => a.order - b.order) : []

  return (
    <div className="media-gallery mt-100 xl-mt-80 lg-mt-60">
      <div id="media_slider" className="carousel slide row">
        <div className="col-lg-10">
          <div className={`bg-white border-20 md-mb-20 ${style ? "" : "shadow4 p-30"}`}>
            <div className="position-relative z-1 overflow-hidden border-20">
              <div className="img-fancy-btn border-10 fw-500 fs-16 color-dark">
                See all {useApiImages ? images.length : 37} Photos
                <Fancybox options={{ Carousel: { infinite: true } }}>
                  {useApiImages ? (
                    sortedImages.map((img, index) => (
                      <a key={index} className="d-block" data-fancybox="img2" href={img.url}></a>
                    ))
                  ) : (
                    ["1", "2", "3"].map((thumb, index) => (
                      <a key={index} className="d-block" data-fancybox="img2" href={`/assets/images/listing/img_large_0${thumb}.jpg`}></a>
                    ))
                  )}
                </Fancybox>
              </div>

              <div className="carousel-inner">
                {useApiImages ? (
                  sortedImages.map((img, index) => (
                    <div key={index} className={`carousel-item ${index === 0 ? 'active' : ''}`}>
                      <Image
                        src={img.url}
                        width={900}
                        height={600}
                        alt={img.alt ?? ''}
                        className="w-100 border-20"
                        style={{ height: '500px', objectFit: 'cover' }}
                      />
                    </div>
                  ))
                ) : (
                  staticGallery.big.map((carousel, index) => (
                    <div key={index} className="carousel-item active">
                      <Image src={carousel} alt="" className="w-100 border-20" />
                    </div>
                  ))
                )}
              </div>

              <button className="carousel-control-prev" type="button" data-bs-target="#media_slider" data-bs-slide="prev">
                <i className="bi bi-chevron-left"></i>
                <span className="visually-hidden">Previous</span>
              </button>
              <button className="carousel-control-next" type="button" data-bs-target="#media_slider" data-bs-slide="next">
                <i className="bi bi-chevron-right"></i>
                <span className="visually-hidden">Next</span>
              </button>
            </div>
          </div>
        </div>

        <div className="col-lg-2">
          <div className={`carousel-indicators position-relative p-15 w-100 h-100 ${style ? "" : "border-15 bg-white shadow4"}`}>
            {useApiImages ? (
              sortedImages.slice(0, 4).map((img, i) => (
                <button
                  key={i}
                  type="button"
                  data-bs-target="#media_slider"
                  data-bs-slide-to={String(i)}
                  className={i === 0 ? "active" : ""}
                  aria-current={i === 0 ? "true" : undefined}
                  aria-label={`Slide ${i + 1}`}
                >
                  <Image
                    src={img.url}
                    width={150}
                    height={100}
                    alt={img.alt ?? ''}
                    className="w-100 border-10"
                    style={{ height: '70px', objectFit: 'cover' }}
                  />
                </button>
              ))
            ) : (
              staticGallery.small.map((carousel, i) => (
                <button
                  key={i}
                  type="button"
                  data-bs-target="#media_slider"
                  data-bs-slide-to={String(i)}
                  className="active"
                  aria-current="true"
                  aria-label="Slide 1"
                >
                  <Image src={carousel} alt="" className="w-100 border-10" />
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MediaGallery
