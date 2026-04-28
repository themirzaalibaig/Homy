import ListingDetailsOne from '@/components/ListingDetails/listing-details-1'

export const metadata = {
  title: 'Property Details | Homy',
}

export default function ListingDetailPage({ params }: { params: { slug: string } }) {
  return <ListingDetailsOne slug={params.slug} />
}
