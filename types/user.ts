export type UserRole = "ADMIN" | "SALES_MANAGER" | "CASHIER" | "CUSTOMER";

export const STAFF_ROLES: UserRole[] = ["ADMIN", "SALES_MANAGER", "CASHIER"];
export const CATALOGUE_WRITE_ROLES: UserRole[] = ["ADMIN", "SALES_MANAGER"];
export const ORDER_MANAGE_ROLES: UserRole[] = [
  "ADMIN",
  "SALES_MANAGER",
  "CASHIER",
];

export const isStaffRole = (role?: UserRole | null) =>
  !!role && STAFF_ROLES.includes(role);

export const canManageCatalogue = (role?: UserRole | null) =>
  !!role && CATALOGUE_WRITE_ROLES.includes(role);

export const REFUND_ROLES: UserRole[] = ["ADMIN", "SALES_MANAGER"];
export const REPORT_ROLES: UserRole[] = ["ADMIN", "SALES_MANAGER"];

export const canManageOrders = (role?: UserRole | null) =>
  !!role && ORDER_MANAGE_ROLES.includes(role);

export const canRecordRefund = (role?: UserRole | null) =>
  !!role && REFUND_ROLES.includes(role);

export const canViewReports = (role?: UserRole | null) =>
  !!role && REPORT_ROLES.includes(role);

export const canAdministerUsers = (role?: UserRole | null) => role === "ADMIN";

export const staffHomePath = (role?: UserRole | null) => {
  if (canViewReports(role)) return "/admin";
  if (canManageOrders(role)) return "/admin/pos";
  return "/admin/inventory";
};

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
};

export type AuthTokens = {
  accessToken: string;
  user: User;
};

export type PaginatedUsers = {
  items: User[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export type UsersQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
};

export type CreateStaffUserInput = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
};

export type UpdateUserInput = {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: UserRole;
  isActive?: boolean;
};

export type ApiEnvelope<T> = {
  data: T;
  meta?: {
    timestamp?: string;
    correlationId?: string;
    version?: string;
  };
};
