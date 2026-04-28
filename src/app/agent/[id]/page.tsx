import Wrapper from '@/layouts/Wrapper'
import HeaderFour from '@/layouts/headers/HeaderFour'
import FooterFour from '@/layouts/footers/FooterFour'
import FancyBanner from '@/components/common/FancyBanner'
import BreadcrumbThree from '@/components/common/breadcrumb/BreadcrumbThree'
import AgentDetailClient from './AgentDetailClient'

export const metadata = {
  title: 'Agent | Homy',
}

export default function AgentDetailPage({ params }: { params: { id: string } }) {
  return (
    <Wrapper>
      <HeaderFour />
      <BreadcrumbThree title="Agent profile" link="/agent" link_title="Agents" sub_title="Profile" style={true} />
      <AgentDetailClient id={params.id} />
      <FancyBanner />
      <FooterFour />
    </Wrapper>
  )
}
