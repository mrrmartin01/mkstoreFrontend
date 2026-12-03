import { logout } from "@/api/features/auth/authSlice";
import { useAppDispatch } from "@/api/reduxHook";
import { apiSlice } from "@/api/services/apiSlice";
import { clearAuthUser } from "@/lib/authSession";
import { useRouter } from "next/navigation";

const useSignout = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleSignout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      clearAuthUser();
    }
    dispatch(logout());
    dispatch(apiSlice.util.resetApiState());
    router.push("/auth/signin");
  };

  return { handleSignout, isLoading: false };
};

export default useSignout;
