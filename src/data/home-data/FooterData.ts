interface DataType {
   id: number;
   page: string;
   widget_title: string;
   widget_class?: string;
   widget_class2?: string;
   footer_link: {
      link: string;
      link_title: string;
   }[];

}

const footer_data: DataType[] = [
   {
      id: 1,
      page: "home_1",
      widget_class: "xs-mt-50",
      widget_title: "Links",
      footer_link: [
          { link: "/", link_title: "Home" },
          { link: "/about_us_01", link_title: "About Us" },
          { link: "/blog_01", link_title: "Blog" },
          { link: "/contact", link_title: "Contact" },
          { link: "/dashboard/dashboard-index", link_title: "Dashboard" }
      ]
   },
   {
      id: 2,
      widget_class: "xs-mt-30",
      page: "home_1",
      widget_title: "Legal",
      footer_link: [
          { link: "/faq", link_title: "Terms & conditions" },
          { link: "/faq", link_title: "Cookie" },
          { link: "/faq", link_title: "Privacy policy" },
          { link: "/faq", link_title: "FAQ" }
      ]
   },
   {
      id: 3,
      widget_class: "xs-mt-30",
      page: "home_1",
      widget_title: "New Listing",
      footer_link: [
          { link: "/listing_01", link_title: "​Buy Apartments" },
          { link: "/listing_02", link_title: "Buy Condos" },
          { link: "listing_03", link_title: "Rent Houses" },
          { link: "listing_04", link_title: "Rent Industrial" },
          { link: "/listing_05", link_title: "Buy Villas" },
          { link: "/listing_06", link_title: "Rent Office" }
      ]
   },
]

export default footer_data;
