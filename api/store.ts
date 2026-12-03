import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/api/features/auth/authSlice";
import { apiSlice } from "@/api/services/apiSlice";

// Ensure injectEndpoints modules are registered
import "@/api/services/auth/authApiSlice";
import "@/api/services/products/productsApiSlice";
import "@/api/services/cart/cartApiSlice";
import "@/api/services/categories/categoriesApiSlice";
import "@/api/services/orders/ordersApiSlice";
import "@/api/services/users/usersApiSlice";
import "@/api/services/pos/posApiSlice";
import "@/api/services/reports/reportsApiSlice";
import "@/api/services/store/storeApiSlice";
import "@/api/services/uploads/uploadsApiSlice";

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
