import BlogPostPageContent from '@/components/blogs/blog-details/BlogPostPageContent'

export const metadata = {
  title: 'Blog | Homy',
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  return <BlogPostPageContent slug={params.slug} />
}
