import { useMemo, useState } from "react";
import { UserPlusIcon } from "lucide-react";

import { PageHeader } from "@/components/molecules/page-header";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { CreateUserDialog } from "@/features/users/components/create-user-dialog";
import { EditUserDialog } from "@/features/users/components/edit-user-dialog";
import { ToggleStatusDialog } from "@/features/users/components/toggle-status-dialog";
import { UserTable } from "@/features/users/components/user-table";
import { USERS_PAGE_SIZE } from "@/features/users/constants";
import { useUsers } from "@/features/users/hooks/use-users";
import { canEditUser, getStatusLockReason } from "@/features/users/permissions";
import type { ManagedUser } from "@/features/users/types";

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [statusTarget, setStatusTarget] = useState<ManagedUser | null>(null);
  const { user: currentUser } = useAuth();
  const { data, isPending, isError, error, refetch } = useUsers({
    page,
    limit: USERS_PAGE_SIZE,
  });

  const users = useMemo(() => data?.users ?? [], [data]);
  const pagination = data?.pagination;

  // Lowercase usernames on the current page; the server stays the final authority on uniqueness.
  const knownUsernames = useMemo(
    () => new Set(users.map((user) => user.username.toLowerCase())),
    [users],
  );

  const totalPages = pagination?.totalPages ?? 1;
  const startNumber = ((pagination?.page ?? page) - 1) * USERS_PAGE_SIZE + 1;

  return (
    <>
      <PageHeader
        title="Pengguna"
        description="Kelola akun pengguna yang dapat masuk ke aplikasi."
        actions={
          <Button onClick={() => setIsCreateOpen(true)}>
            <UserPlusIcon />
            Tambah Pengguna
          </Button>
        }
      />

      {isError ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-10 text-center">
          <p className="text-sm text-destructive">
            {error.message || "Gagal memuat daftar pengguna."}
          </p>
          <Button variant="outline" onClick={() => refetch()}>
            Coba lagi
          </Button>
        </div>
      ) : (
        <>
          <UserTable
            users={users}
            isLoading={isPending}
            startNumber={startNumber}
            canEdit={(target) => canEditUser(currentUser, target)}
            onEdit={setEditingUser}
            getStatusLockReason={(target) =>
              getStatusLockReason(currentUser, target)
            }
            onToggleStatus={setStatusTarget}
          />

          {pagination && pagination.total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
              <span>
                Halaman {pagination.page} dari {totalPages} ({pagination.total}{" "}
                pengguna)
              </span>
              <Pagination className="mx-0 w-auto">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      text="Sebelumnya"
                      aria-disabled={page <= 1}
                      className={page <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                    />
                  </PaginationItem>
                  {Array.from({ length: totalPages }, (_, index) => index + 1)
                    .filter((number) => Math.abs(number - page) <= 1 || number === 1 || number === totalPages)
                    .map((number) => (
                      <PaginationItem key={number}>
                        <PaginationLink
                          isActive={number === page}
                          className="cursor-pointer"
                          onClick={() => setPage(number)}
                        >
                          {number}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                  <PaginationItem>
                    <PaginationNext
                      text="Berikutnya"
                      aria-disabled={page >= totalPages}
                      className={page >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </>
      )}

      {editingUser && (
        <EditUserDialog
          key={editingUser.userId}
          user={editingUser}
          actor={currentUser}
          onOpenChange={(open) => !open && setEditingUser(null)}
          knownUsernames={knownUsernames}
        />
      )}

      {statusTarget && (
        <ToggleStatusDialog
          key={statusTarget.userId}
          user={statusTarget}
          onOpenChange={(open) => !open && setStatusTarget(null)}
        />
      )}

      <CreateUserDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        knownUsernames={knownUsernames}
      />
    </>
  );
}
