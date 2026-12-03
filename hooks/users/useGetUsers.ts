import { useGetUsersQuery } from "@/redux/services/users/usersApiSlice";
import type { UsersQueryParams } from "@/types/user";

const useGetUsers = (params?: UsersQueryParams) => {
  const { data, isLoading, isError, isFetching, refetch } =
    useGetUsersQuery(params);
  return {
    users: data?.items ?? [],
    pagination: data?.pagination,
    isLoading,
    isError,
    isFetching,
    refetch,
  };
};

export default useGetUsers;
