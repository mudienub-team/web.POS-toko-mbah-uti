import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { login as loginRequest } from "@/services/auth-service";
import { ROLE_HOME } from "../constants";
import { useAuth } from "./use-auth";

export function useLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: loginRequest,
    onSuccess: ({ data }) => {
      login(data);
      toast.success(`Selamat datang, ${data.user.identityData}`);
      navigate(ROLE_HOME[data.user.role], { replace: true });
    },
  });
}
