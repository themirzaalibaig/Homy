interface AmenityItem {
  amenity: { id: string; name: string; icon: string | null }
}

interface CommonAmenitiesProps {
  amenities?: AmenityItem[]
}

const fallbackAmenities = ["A/C & Heating", "Garages", "Garden", "Disabled Access", "Swimming Pool", "Parking", "Wifi", "Pet Friendly", "Ceiling Height", "Fireplace", "Play Ground", "Elevator"]

const CommonAmenities = ({ amenities }: CommonAmenitiesProps) => {
  const list = amenities && amenities.length > 0
    ? amenities.map((a) => a.amenity.name)
    : fallbackAmenities

  return (
    <>
      <h4 className="mb-20">Amenities</h4>
      <p className="fs-20 lh-lg pb-25">Risk management & compliance, when approached strategically, have the potential</p>
      <ul className="style-none d-flex flex-wrap justify-content-between list-style-two">
        {list.map((name, i) => (
          <li key={i}>{name}</li>
        ))}
      </ul>
    </>
  )
}

export default CommonAmenities
