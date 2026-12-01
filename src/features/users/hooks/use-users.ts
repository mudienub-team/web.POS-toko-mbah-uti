import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getUsers } from "@/services/user-service";
import type { UserListParams } from "../types";

export const USERS_QUERY_KEY = ["users"] as const;

/** Loads the user list; keeps the previous page visible while the next one loads. */
export function useUsers(params: UserListParams) {
  return useQuery({
    queryKey: [...USERS_QUERY_KEY, params],
    queryFn: () => getUsers(params),
    select: (response) => response.data,
    placeholderData: keepPreviousData,
  });
}
