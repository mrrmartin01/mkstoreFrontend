import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  Layers,
  LineChart,
  Package,
  RotateCcw,
  SwatchBook,
  Settings,
  Store,
  Tag,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import {
  canAdministerUsers,
  canManageCatalogue,
  canManageOrders,
  canViewReports,
  type UserRole,
} from "@/types/user";

export type StaffNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  visible: (role?: UserRole | null) => boolean;
};

export type StaffNavGroup = {
  label: string;
  items: StaffNavItem[];
};

export const staffNavGroups: StaffNavGroup[] = [
  {
    label: "Operations",
    items: [
      {
        title: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        visible: canViewReports,
      },
      {
        title: "POS",
        href: "/admin/pos",
        icon: Store,
        visible: canManageOrders,
      },
      {
        title: "Orders",
        href: "/admin/orders",
        icon: ClipboardList,
        visible: canManageOrders,
      },
      {
        title: "Returns",
        href: "/admin/returns",
        icon: RotateCcw,
        visible: canManageOrders,
      },
    ],
  },
  {
    label: "Catalogue",
    items: [
      {
        title: "Products",
        href: "/admin/products",
        icon: Package,
        visible: canManageCatalogue,
      },
      {
        title: "Variants",
        href: "/admin/variants",
        icon: SwatchBook,
        visible: canManageCatalogue,
      },
      {
        title: "Categories",
        href: "/admin/categories",
        icon: Layers,
        visible: canManageCatalogue,
      },
      {
        title: "Inventory",
        href: "/admin/inventory",
        icon: Warehouse,
        visible: () => true,
      },
      {
        title: "Promos",
        href: "/admin/promos",
        icon: Tag,
        visible: canManageCatalogue,
      },
    ],
  },
  {
    label: "Insights",
    items: [
      {
        title: "Sales",
        href: "/admin/sales",
        icon: LineChart,
        visible: canViewReports,
      },
      {
        title: "Reports",
        href: "/admin/reports",
        icon: BarChart3,
        visible: canViewReports,
      },
    ],
  },
  {
    label: "Admin",
    items: [
      {
        title: "Users",
        href: "/admin/users",
        icon: Users,
        visible: canAdministerUsers,
      },
      {
        title: "Settings",
        href: "/admin/settings",
        icon: Settings,
        visible: canAdministerUsers,
      },
    ],
  },
];

export function staffNavForRole(role?: UserRole | null) {
  return staffNavGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.visible(role)),
    }))
    .filter((group) => group.items.length > 0);
}

export function staffPageTitle(pathname: string) {
  if (pathname === "/admin") return "Dashboard";
  const match = staffNavGroups
    .flatMap((group) => group.items)
    .find(
      (item) =>
        item.href !== "/admin" && pathname.startsWith(item.href),
    );
  return match?.title ?? "Staff";
}
