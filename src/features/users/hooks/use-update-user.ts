import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateUser } from "@/services/user-service";
import type { UpdateUserRequest } from "../types";
import { USERS_QUERY_KEY } from "./use-users";

type UpdateUserVariables = { userId: string; payload: UpdateUserRequest };

/** Updates a user, then refetches the list so the table shows the new data. */
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, payload }: UpdateUserVariables) =>
      updateUser(userId, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY }),
  });
}
