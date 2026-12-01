import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateUserStatus } from "@/services/user-service";
import type { UpdateUserStatusRequest } from "../types";
import { USERS_QUERY_KEY } from "./use-users";

type UpdateUserStatusVariables = {
  userId: string;
  payload: UpdateUserStatusRequest;
};

/** Changes the account status, then refetches the list so the badge updates in place. */
export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, payload }: UpdateUserStatusVariables) =>
      updateUserStatus(userId, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY }),
  });
}
