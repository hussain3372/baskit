"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";

import {
  LayoutDashboard,
  Package,
  Tags,
  Layers,
  Palette,
  Ruler,
  Box,
  Boxes,
  ShoppingBag,
  ClipboardList,
  Bell,
  Megaphone,
  Gift,
  DatabaseBackup,
} from "lucide-react";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path: string;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const iconClass = "h-5 w-5";

const navGroups: NavGroup[] = [
  {
    title: "Overview",
    items: [
      {
        icon: <LayoutDashboard className={iconClass} />,
        name: "Dashboard",
        path: "/admin",
      },
    ],
  },
  {
    title: "Product Setup",
    items: [
      {
        icon: <Package className={iconClass} />,
        name: "Products",
        path: "/admin/products",
      },
      {
        icon: <Gift className={iconClass} />,
        name: "Occasions",
        path: "/admin/category",
      },
      {
        icon: <Layers className={iconClass} />,
        name: "Product Types",
        path: "/admin/product-category",
      },
      {
        icon: <Tags className={iconClass} />,
        name: "Product Subtypes",
        path: "/admin/product-subtype",
      },
      {
        icon: <Palette className={iconClass} />,
        name: "Product Styles",
        path: "/admin/product-style",
      },
      {
        icon: <Ruler className={iconClass} />,
        name: "Product Sizes",
        path: "/admin/product-sizes",
      },
      {
        icon: <Box className={iconClass} />,
        name: "Baskit Containers",
        path: "/admin/baskit-container",
      },
    ],
  },
  {
    title: "Inventory",
    items: [
      {
        icon: <Boxes className={iconClass} />,
        name: "Inventory Item Types",
        path: "/admin/catalog-types",
      },
      {
        icon: <Package className={iconClass} />,
        name: "Inventory Items",
        path: "/admin/inventory",
      },
    ],
  },
  {
    title: "Orders",
    items: [
      {
        icon: <ShoppingBag className={iconClass} />,
        name: "Orders",
        path: "/admin/orders",
      },
      {
        icon: <ClipboardList className={iconClass} />,
        name: "Bouquet Requests",
        path: "/admin/custom-bouquet-orders",
      },
    ],
  },
  {
    title: "Communication",
    items: [
      {
        icon: <Megaphone className={iconClass} />,
        name: "Announcements",
        path: "/admin/announcements",
      },
      {
        icon: <Bell className={iconClass} />,
        name: "Notifications",
        path: "/admin/notifications",
      },
       {
        icon: <DatabaseBackup className={iconClass} />,
        name: "Database Backup",
        path: "/admin/backups",
      },
    ],
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();

  const showSidebarLabels = isExpanded || isHovered || isMobileOpen;

  const isActive = (path: string) => {
    if (path === "/admin") return pathname === path;
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <aside
      className={`fixed left-0 top-0 z-50 mt-16 flex h-screen flex-col border-r border-gray-200 bg-white px-5 text-gray-900 transition-all duration-300 ease-in-out dark:border-gray-800 dark:bg-gray-900 lg:mt-0
        ${
          isExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
              ? "w-[290px]"
              : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`pb-8 pt-4 flex ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link href="/">
          {showSidebarLabels ? (
            <>
              <h1 className="text-[50px] italic text-[#4E0A0B] dark:hidden">
                Baskit
              </h1>
              <h1 className="hidden text-[50px] italic text-[#b18283] dark:block">
                Baskit
              </h1>
            </>
          ) : (
            <h1 className="text-[50px] italic text-black dark:text-white">
              B
            </h1>
          )}
        </Link>
      </div>

      <div className="no-scrollbar flex h-full flex-col overflow-y-auto duration-300 ease-linear">
        <nav className="mb-6">
          <div className="flex flex-col gap-6">
            {navGroups.map((group) => (
              <div key={group.title}>
                {showSidebarLabels && (
                  <div className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-400 dark:text-gray-500">
                    {group.title}
                  </div>
                )}

                <ul className="flex flex-col gap-2">
                  {group.items.map((nav) => {
                    const active = isActive(nav.path);

                    return (
                      <li key={nav.name}>
                        <Link
                          href={nav.path}
                          className={`menu-item group ${
                            active ? "menu-item-active" : "menu-item-inactive"
                          }`}
                        >
                          <span
                            className={
                              active
                                ? "menu-item-icon-active"
                                : "menu-item-icon-inactive"
                            }
                          >
                            {nav.icon}
                          </span>

                          {showSidebarLabels && (
                            <span className="menu-item-text">{nav.name}</span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;