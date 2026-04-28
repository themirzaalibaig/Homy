import BlogOne from '@/components/blogs/blog-one'
import Wrapper from '@/layouts/Wrapper'

export const metadata = {
  title: 'Blog | Homy',
}

export default function BlogPage() {
  return (
    <Wrapper>
      <BlogOne />
    </Wrapper>
  )
}
