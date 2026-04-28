interface MenuItem {
  id: number
  title: string
  class_name?: string
  link: string
  has_dropdown: boolean
  sub_menus?: {
    link: string
    title: string
  }[]
  menu_column?: {
    id: number
    mega_title: string
    mega_menus: {
      link: string
      title: string
    }[]
  }[]
}

const menu_data: MenuItem[] = [
  {
    id: 1,
    has_dropdown: false,
    title: 'Home',
    link: '/',
  },
  {
    id: 2,
    has_dropdown: false,
    title: 'Listings',
    link: '/listings',
  },
  {
    id: 3,
    has_dropdown: true,
    title: 'Discover',
    class_name: 'mega-dropdown-sm',
    link: '#',
    menu_column: [
      {
        id: 1,
        mega_title: 'Company',
        mega_menus: [
          { link: '/about', title: 'About us' },
          { link: '/agency', title: 'Agencies' },
          { link: '/agent', title: 'Agents' },
          { link: '/pricing', title: 'Pricing' },
        ],
      },
      {
        id: 2,
        mega_title: 'Resources',
        mega_menus: [
          { link: '/blog', title: 'Blog' },
          { link: '/compare', title: 'Compare properties' },
          { link: '/faq', title: 'FAQ' },
          { link: '/contact', title: 'Contact' },
        ],
      },
    ],
  },
  {
    id: 4,
    has_dropdown: false,
    title: 'Blog',
    link: '/blog',
  },
]

export default menu_data
