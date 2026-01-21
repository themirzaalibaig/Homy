interface MenuItem {
    id: number;
    title: string;
    class_name?:string;
    link: string;
    has_dropdown: boolean;
    sub_menus?: {
        link: string;
        title: string;
    }[];
    menu_column?: {
        id: number;
        mega_title: string;
        mega_menus: {
            link: string;
            title: string;
        }[];
    }[]
}[];

const menu_data: MenuItem[] = [
    {
        id: 1,
        has_dropdown: false,
        title: "Home",
        link: "/",
    },
    {
        id: 2,
        has_dropdown: true,
        title: "Properties",
        link: "#",
        sub_menus: [
            { link: "/listing_01", title: "Grid View" },
            { link: "/listing_02", title: "List View" },
            { link: "/listing_details_01", title: "Property Details" },
        ],
    },
    {
        id: 3,
        has_dropdown: true,
        title: "Pages",
        link: "#",
        sub_menus: [
            { link: "/about_us_01", title: "About Us" },
            { link: "/agent", title: "Agents" },
            { link: "/agency", title: "Agencies" },
            { link: "/pricing_01", title: "Pricing" },
            { link: "/faq", title: "FAQ" },
        ],
    },
    {
        id: 4,
        has_dropdown: true,
        title: "Blog",
        link: "#",
        sub_menus: [
            { link: "/blog_01", title: "Blog Grid" },
            { link: "/blog_02", title: "Blog List" },
            { link: "/blog_details", title: "Blog Details" },
        ],
    },
    {
        id: 5,
        has_dropdown: false,
        title: "Contact",
        link: "/contact",
    },
];
export default menu_data;
