import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { ApiError } from "@/lib/axios";
import { logout as logoutRequest } from "@/services/auth-service";
import { useAuth } from "./use-auth";

/**
 * Logout: akhiri sesi di server, lalu SELALU hapus state lokal dan arahkan ke /login,
 * walau request gagal (offline, token sudah tidak valid, dsb.) agar user tidak terjebak.
 */
export function useLogout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: logoutRequest,
    onSettled: (_data, error) => {
      logout();
      navigate("/login", { replace: true });

      // 401 berarti sesi di server memang sudah berakhir, jadi tetap dianggap berhasil.
      const serverUnreachable =
        error instanceof ApiError && error.status === undefined;

      if (serverUnreachable) {
        toast.warning("Anda keluar dari perangkat ini", {
          description:
            "Server tidak dapat dihubungi; sesi di server akan berakhir otomatis saat idle.",
        });
      } else {
        toast.success("Anda telah keluar");
      }
    },
  });
}
