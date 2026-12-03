export type StoreNavLink = {
  title: string;
  href: string;
};

/** Primary storefront links shown in the desktop header. */
export const primaryNavLinks: StoreNavLink[] = [
  { title: "Shop", href: "/products" },
  { title: "New", href: "/products?sort=newest" },
  { title: "Deals", href: "/products?onSale=true" },
  { title: "About", href: "/about" },
  { title: "Help", href: "/help" },
];

/** Extra store pages linked from the mobile menu and footer. */
export const moreNavLinks: StoreNavLink[] = [
  { title: "Contact", href: "/contact" },
  { title: "Shipping", href: "/shipping" },
];

export const accountNavLinks: StoreNavLink[] = [
  { title: "Bag", href: "/cart" },
  { title: "Orders", href: "/orders" },
  { title: "Account", href: "/profile" },
];

export const mobileNavLinks: StoreNavLink[] = [
  { title: "Home", href: "/" },
  ...primaryNavLinks,
  ...moreNavLinks,
  ...accountNavLinks,
];

export const footerNavGroups: Array<{ title: string; links: StoreNavLink[] }> = [
  {
    title: "Shop",
    links: [
      { title: "Catalogue", href: "/products" },
      { title: "New arrivals", href: "/products?sort=newest" },
      { title: "Best sellers", href: "/products?sort=popular" },
      { title: "Deals", href: "/products?onSale=true" },
      { title: "Bag", href: "/cart" },
      { title: "Orders", href: "/orders" },
    ],
  },
  {
    title: "Company",
    links: [
      { title: "About", href: "/about" },
      { title: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { title: "Help", href: "/help" },
      { title: "Shipping", href: "/shipping" },
      { title: "Account", href: "/profile" },
    ],
  },
];
