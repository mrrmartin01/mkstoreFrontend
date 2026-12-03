import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { logout } from "../features/auth/authSlice";
import { clearAuthUser } from "@/lib/authSession";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${process.env.NEXT_PUBLIC_API_URL}/api/v1`,
  credentials: "include",
  prepareHeaders: (headers) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      const guest = localStorage.getItem("mk_guest");
      if (guest) {
        headers.set("X-Guest-Token", guest);
      }
    }
    return headers;
  },
});

const isAuthCredentialRequest = (args: string | FetchArgs) => {
  const url = typeof args === "string" ? args : args.url;
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/register") ||
    url.includes("/auth/forgot-password") ||
    url.includes("/auth/reset-password")
  );
};

const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  const guestHeader =
    result.meta && "response" in result.meta
      ? result.meta.response?.headers.get("x-guest-token")
      : null;
  if (guestHeader && typeof window !== "undefined") {
    localStorage.setItem("mk_guest", guestHeader);
  }

  // Only real unauthorized responses clear the session.
  // FETCH_ERROR (API down) must not kick staff out of offline POS.
  if (
    result.error &&
    result.error.status === 401 &&
    !isAuthCredentialRequest(args)
  ) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      clearAuthUser();
    }
    api.dispatch(logout());
    if (
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/auth")
    ) {
      // Outside React tree - full navigation is intentional after auth loss
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/auth/signin");
    }
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithAuth,
  tagTypes: [
    "Products",
    "Cart",
    "Orders",
    "User",
    "Users",
    "Categories",
    "Inventory",
    "Reports",
    "Promos",
    "Settings",
    "Wishlist",
    "Reviews",
    "PosCatalogue",
    "Notifications",
    "Returns",
  ],
  endpoints: () => ({}),
});
