import {
  useCreateUserMutation,
  useDeactivateUserMutation,
  useUpdateUserMutation,
} from "@/redux/services/users/usersApiSlice";
import { useToast } from "@/hooks/use-toast";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { CreateStaffUserInput, UpdateUserInput } from "@/types/user";

const getErrorMessage = (err: unknown, fallback: string) => {
  if (typeof err === "object" && err !== null) {
    const error = err as FetchBaseQueryError & {
      data?: { message?: string | string[] };
    };
    if (error.data?.message) {
      return Array.isArray(error.data.message)
        ? error.data.message.join(", ")
        : String(error.data.message);
    }
  }
  return fallback;
};

const useUserMutations = () => {
  const { toast } = useToast();
  const [createUser, createState] = useCreateUserMutation();
  const [updateUser, updateState] = useUpdateUserMutation();
  const [deactivateUser, deactivateState] = useDeactivateUserMutation();

  const handleCreate = async (data: CreateStaffUserInput) => {
    try {
      const user = await createUser(data).unwrap();
      toast({
        title: "User created",
        description: `${user.fullName} can now sign in.`,
        variant: "success",
      });
      return user;
    } catch (err) {
      toast({
        title: "Could not create user",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  const handleUpdate = async (id: string, data: UpdateUserInput) => {
    try {
      const user = await updateUser({ id, data }).unwrap();
      toast({
        title: "User updated",
        description: `${user.fullName} was saved.`,
        variant: "success",
      });
      return user;
    } catch (err) {
      toast({
        title: "Could not update user",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  const handleDeactivate = async (id: string) => {
    try {
      await deactivateUser(id).unwrap();
      toast({
        title: "User deactivated",
        description: "The account was kept and can no longer sign in.",
        variant: "success",
      });
      return true;
    } catch (err) {
      toast({
        title: "Could not deactivate user",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return false;
    }
  };

  return {
    handleCreate,
    handleUpdate,
    handleDeactivate,
    isCreating: createState.isLoading,
    isUpdating: updateState.isLoading,
    isDeactivating: deactivateState.isLoading,
  };
};

export default useUserMutations;
