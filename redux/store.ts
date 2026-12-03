import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/redux/features/auth/authSlice";
import { apiSlice } from "@/redux/services/apiSlice";

// Ensure injectEndpoints modules are registered
import "@/redux/services/auth/authApiSlice";
import "@/redux/services/products/productsApiSlice";
import "@/redux/services/cart/cartApiSlice";
import "@/redux/services/categories/categoriesApiSlice";
import "@/redux/services/orders/ordersApiSlice";
import "@/redux/services/users/usersApiSlice";
import "@/redux/services/pos/posApiSlice";
import "@/redux/services/reports/reportsApiSlice";
import "@/redux/services/store/storeApiSlice";
import "@/redux/services/uploads/uploadsApiSlice";
import "@/redux/services/notifications/notificationsApiSlice";
import "@/redux/services/returns/returnsApiSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      [apiSlice.reducerPath]: apiSlice.reducer,
      auth: authReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(apiSlice.middleware),
    devTools: process.env.NODE_ENV === "development",
  });

export const store = makeStore();
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
