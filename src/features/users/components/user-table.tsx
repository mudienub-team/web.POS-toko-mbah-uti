import { PencilIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROLE_LABEL } from "@/features/auth/constants";
import { cn } from "@/lib/utils";
import { ACCOUNT_STATUS_LABEL, USERS_PAGE_SIZE } from "../constants";
import type { ManagedUser } from "../types";

type UserTableProps = {
  users: ManagedUser[];
  isLoading: boolean;
  /** Number of the first row on the current page, used for the "No." column. */
  startNumber: number;
  /** Whether the logged-in user may edit the given account. */
  canEdit: (user: ManagedUser) => boolean;
  onEdit: (user: ManagedUser) => void;
};

function StatusBadge({ status }: { status: string }) {
  const isActive = status === "active";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        isActive
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
          : "bg-muted text-muted-foreground",
      )}
    >
      {ACCOUNT_STATUS_LABEL[status] ?? status}
    </span>
  );
}

export function UserTable({
  users,
  isLoading,
  startNumber,
  canEdit,
  onEdit,
}: UserTableProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-14">No.</TableHead>
            <TableHead>Nama</TableHead>
            <TableHead>Username</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-16 text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading &&
            Array.from({ length: USERS_PAGE_SIZE / 2 }, (_, index) => (
              <TableRow key={`skeleton-${index}`}>
                {Array.from({ length: 6 }, (_, cell) => (
                  <TableCell key={cell}>
                    <Skeleton className="h-4 w-full max-w-40" />
                  </TableCell>
                ))}
              </TableRow>
            ))}

          {!isLoading && users.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={6}
                className="py-10 text-center text-muted-foreground"
              >
                Belum ada akun pengguna.
              </TableCell>
            </TableRow>
          )}

          {!isLoading &&
            users.map((user, index) => (
              <TableRow key={user.userId}>
                <TableCell className="text-muted-foreground">
                  {startNumber + index}
                </TableCell>
                <TableCell className="font-medium">{user.identityData}</TableCell>
                <TableCell>{user.username}</TableCell>
                <TableCell>{ROLE_LABEL[user.role] ?? user.role}</TableCell>
                <TableCell>
                  <StatusBadge status={user.accountStatus} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Edit ${user.username}`}
                    title={
                      canEdit(user)
                        ? "Edit pengguna"
                        : "Hanya Owner yang dapat mengedit akun Owner"
                    }
                    disabled={!canEdit(user)}
                    onClick={() => onEdit(user)}
                  >
                    <PencilIcon />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}
