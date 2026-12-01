import {
  MoreHorizontalIcon,
  PencilIcon,
  UserCheckIcon,
  UserXIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  /** Returns why the status of the account cannot be changed, or null when allowed. */
  getStatusLockReason: (user: ManagedUser) => string | null;
  onToggleStatus: (user: ManagedUser) => void;
};

function StatusBadge({ status }: { status: string }) {
  const isActive = status === "active";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
        isActive
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
          : "bg-muted text-muted-foreground",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          isActive ? "bg-emerald-500" : "bg-muted-foreground/60",
        )}
      />
      {ACCOUNT_STATUS_LABEL[status] ?? status}
    </span>
  );
}

type RowActionsMenuProps = {
  user: ManagedUser;
  canEdit: boolean;
  /** Why the status cannot be changed, or null when allowed. */
  statusLockReason: string | null;
  onEdit: () => void;
  onToggleStatus: () => void;
};

/** Compact "more" (meatball) menu holding every row action. */
function RowActionsMenu({
  user,
  canEdit,
  statusLockReason,
  onEdit,
  onToggleStatus,
}: RowActionsMenuProps) {
  const isActive = user.accountStatus === "active";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Aksi untuk ${user.username}`}
          />
        }
      >
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem
          disabled={!canEdit}
          title={canEdit ? undefined : "Hanya Owner yang dapat mengedit akun Owner"}
          onClick={onEdit}
        >
          <PencilIcon />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant={isActive ? "destructive" : "default"}
          disabled={!!statusLockReason}
          title={statusLockReason ?? undefined}
          onClick={onToggleStatus}
        >
          {isActive ? <UserXIcon /> : <UserCheckIcon />}
          {isActive ? "Nonaktifkan" : "Aktifkan"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function UserTable({
  users,
  isLoading,
  startNumber,
  canEdit,
  onEdit,
  getStatusLockReason,
  onToggleStatus,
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
                  <RowActionsMenu
                    user={user}
                    canEdit={canEdit(user)}
                    statusLockReason={getStatusLockReason(user)}
                    onEdit={() => onEdit(user)}
                    onToggleStatus={() => onToggleStatus(user)}
                  />
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}
