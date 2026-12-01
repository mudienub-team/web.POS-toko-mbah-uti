import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createUser } from "@/services/user-service";
import { USERS_QUERY_KEY } from "./use-users";

/** Creates a user, then refetches the list so the new account shows up in the table. */
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY }),
  });
}
