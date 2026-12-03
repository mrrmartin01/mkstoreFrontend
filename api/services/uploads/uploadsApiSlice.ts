import type { ApiEnvelope } from "@/types/user";
import { apiSlice } from "../apiSlice";

export type UploadedImage = {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
};

export const uploadsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    uploadImageFile: builder.mutation<UploadedImage, File>({
      query: (file) => {
        const body = new FormData();
        body.append("file", file);
        return {
          url: "/uploads/image",
          method: "POST",
          body,
        };
      },
      transformResponse: (response: ApiEnvelope<UploadedImage>) => response.data,
    }),

    uploadImageUrl: builder.mutation<UploadedImage, string>({
      query: (url) => ({
        url: "/uploads/image",
        method: "POST",
        body: { url },
      }),
      transformResponse: (response: ApiEnvelope<UploadedImage>) => response.data,
    }),
  }),
});

export const { useUploadImageFileMutation, useUploadImageUrlMutation } =
  uploadsApiSlice;
