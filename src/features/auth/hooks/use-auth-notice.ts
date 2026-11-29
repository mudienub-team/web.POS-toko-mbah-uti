import { useEffect } from "react";
import { toast } from "sonner";

import { consumeAuthNotice } from "../auth-storage";
import { AUTH_NOTICE_MESSAGE } from "../constants";

/** Tampilkan notifikasi (mis. sesi berakhir) yang ditinggalkan sebelum redirect ke login. */
export function useAuthNotice() {
  useEffect(() => {
    const notice = consumeAuthNotice();
    if (!notice) return;

    const { title, description } = AUTH_NOTICE_MESSAGE[notice];
    toast.warning(title, { description, id: notice });
  }, []);
}
