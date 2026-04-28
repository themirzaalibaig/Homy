import Wrapper from '@/layouts/Wrapper'
import HeaderOne from '@/layouts/headers/HeaderOne'
import FooterFour from '@/layouts/footers/FooterFour'
import FancyBanner from '@/components/common/FancyBanner'
import AgencyDetailClient from './AgencyDetailClient'

export const metadata = {
  title: 'Agency | Homy',
}

export default function AgencyDetailPage({ params }: { params: { id: string } }) {
  return (
    <Wrapper>
      <HeaderOne style={true} />
      <AgencyDetailClient id={params.id} />
      <FancyBanner />
      <FooterFour />
    </Wrapper>
  )
}
