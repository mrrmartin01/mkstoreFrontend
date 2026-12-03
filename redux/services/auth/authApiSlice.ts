import type { ApiEnvelope, AuthTokens, User } from "@/types/user";
import { apiSlice } from "../apiSlice";
import { setAuth } from "@/redux/features/auth/authSlice";
import { saveAuthUser } from "@/lib/authSession";

export const authApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    signin: builder.mutation<AuthTokens, { email: string; password: string }>({
      query: ({ email, password }) => ({
        url: "/auth/login",
        method: "POST",
        body: { email, password },
      }),
      transformResponse: (response: ApiEnvelope<AuthTokens>) => response.data,
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          localStorage.setItem("accessToken", data.accessToken);
          saveAuthUser(data.user);
          dispatch(setAuth(data.user));
        } catch {
          // handled by caller
        }
      },
    }),

    signup: builder.mutation<
      AuthTokens,
      { email: string; password: string; firstName: string; lastName: string }
    >({
      query: (body) => ({
        url: "/auth/register",
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<AuthTokens>) => response.data,
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          localStorage.setItem("accessToken", data.accessToken);
          saveAuthUser(data.user);
          dispatch(setAuth(data.user));
        } catch {
          // handled by caller
        }
      },
    }),

    forgotPassword: builder.mutation<{ ok: true }, { email: string }>({
      query: (body) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body,
      }),
    }),

    resetPassword: builder.mutation<
      { ok: true },
      { token: string; password: string }
    >({
      query: (body) => ({
        url: "/auth/reset-password",
        method: "POST",
        body,
      }),
    }),

    getUser: builder.query<User, void>({
      query: () => ({
        url: "/users/me",
        method: "GET",
      }),
      transformResponse: (response: ApiEnvelope<User>) => response.data,
      providesTags: ["User"],
    }),
  }),
});

export const {
  useSigninMutation,
  useSignupMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetUserQuery,
  useLazyGetUserQuery,
} = authApiSlice;
