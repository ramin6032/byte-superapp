import { ChessQueen, HomeIcon, User, Wallet, Smartphone } from "lucide-react";

export type NavItem = {
  id: string;
  label: string;
  icon: React.ComponentType<{
    size?: number;
    strokeWidth?: number;
    className?: string;
  }>;
  route: string;
  isActive?: boolean;
  badge?: string | number;
};

export const SUPERAPP_NAV_ITEMS: NavItem[] = [
  {
    id: "club",
    label: "باشگاه",
    icon: ChessQueen,
    route: "/club",
  },
  {
    id: "profile",
    label: "پروفایل",
    icon: User,
    route: "/profile",
  },
  {
    id: "home",
    label: "خانه",
    icon: HomeIcon,
    route: "/homePage",
    isActive: true,
  },
  {
    id: "subscriptions",
    label: "اشتراک من",
    icon: Smartphone,
    route: "/subscriptions",
  },
  {
    id: "transactions",
    label: "تراکنش‌ها",
    icon: Wallet,
    route: "/transactions",
  },
];

export const getDashboardNavItems = (subscriptionPath: string, operationKind: "service" | "traffic" = "service"): NavItem[] => [
  {
    id: "club",
    label: "باشگاه",
    icon: ChessQueen,
    route: "/club",
  },
  {
    id: "report",
    label: "گزارشات",
    icon: User,
    route: `${subscriptionPath}/reports`,
  },
  {
    id: "operation",
    label: "عملیات",
    icon: HomeIcon,
    route: `${subscriptionPath}/${operationKind}`,
    isActive: true,
  },
  {
    id: "home",
    label: "صفحه اصلی",
    icon: Smartphone,
    route: subscriptionPath,
  },
];
