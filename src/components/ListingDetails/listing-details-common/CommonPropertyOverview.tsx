import Image, { StaticImageData } from "next/image"

import icon_1 from "@/assets/images/icon/icon_47.svg"
import icon_2 from "@/assets/images/icon/icon_48.svg"
import icon_3 from "@/assets/images/icon/icon_49.svg"
import icon_4 from "@/assets/images/icon/icon_50.svg"
import icon_5 from "@/assets/images/icon/icon_51.svg"

interface CommonPropertyOverviewProps {
  sqft?: number
  bedrooms?: number
  bathrooms?: number
  kitchens?: number
  type?: string
}

const CommonPropertyOverview = ({ sqft, bedrooms, bathrooms, kitchens, type }: CommonPropertyOverviewProps) => {
  const items: { icon: StaticImageData; title: string }[] = [
    { icon: icon_1, title: `Sqft . ${sqft?.toLocaleString() ?? '3,720'}` },
    { icon: icon_2, title: `Bed . ${bedrooms != null ? String(bedrooms).padStart(2, '0') : '03'}` },
    { icon: icon_3, title: `Bath . ${bathrooms ?? 2}` },
    { icon: icon_4, title: `Kitchen . ${kitchens != null ? String(kitchens).padStart(2, '0') : '01'}` },
    { icon: icon_5, title: `Type . ${type ?? 'Apartment'}` },
  ]

  return (
    <ul className="style-none d-flex flex-wrap align-items-center justify-content-between">
      {items.map((item, i) => (
        <li key={i}>
          <Image src={item.icon} alt="" className="lazy-img icon" />
          <span className="fs-20 color-dark">{item.title}</span>
        </li>
      ))}
    </ul>
  )
}

export default CommonPropertyOverview
