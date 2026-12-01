import { useMemo, useState, type FormEvent } from "react";
import { SaveIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { ROLE_LABEL } from "@/features/auth/constants";
import type { AuthUser, Role } from "@/features/auth/types";
import {
  ASSIGNABLE_ROLES,
  NAME_MAX_LENGTH,
  USERNAME_MAX_LENGTH,
} from "../constants";
import { useUpdateUser } from "../hooks/use-update-user";
import { getRoleLockReason } from "../permissions";
import type { ManagedUser, UpdateUserRequest } from "../types";
import {
  mapApiErrorToFormErrors,
  validateEditUserForm,
  type CreateUserFormErrors,
  type EditUserFormValues,
} from "../validation";

type EditUserDialogProps = {
  /** The user being edited. Mount the dialog with `key={user.userId}` to reset its state. */
  user: ManagedUser;
  /** The logged-in user, used to apply the role rules of the backend. */
  actor: AuthUser | null;
  onOpenChange: (open: boolean) => void;
  /** Usernames already loaded in the table (lowercase), for an instant duplicate check. */
  knownUsernames: ReadonlySet<string>;
};

export function EditUserDialog({
  user,
  actor,
  onOpenChange,
  knownUsernames,
}: EditUserDialogProps) {
  const [values, setValues] = useState<EditUserFormValues>({
    identityData: user.identityData,
    username: user.username,
    role: user.role,
  });
  const [errors, setErrors] = useState<CreateUserFormErrors>({});
  const { mutate, isPending, error } = useUpdateUser();

  const roleLockReason = getRoleLockReason(actor, user);
  // Only an owner may grant the owner role (an existing owner keeps their option).
  const roleOptions = useMemo(
    () =>
      ASSIGNABLE_ROLES.filter(
        (role) =>
          role !== "owner" || actor?.role === "owner" || user.role === "owner",
      ).map((role) => ({ value: role, label: ROLE_LABEL[role] })),
    [actor, user.role],
  );

  const setField = <K extends keyof EditUserFormValues>(
    field: K,
    value: EditUserFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  // Build a partial payload containing only the fields that differ from the stored user.
  const buildPayload = (): UpdateUserRequest => {
    const payload: UpdateUserRequest = {};
    const name = values.identityData.trim();
    const username = values.username.trim();
    if (name !== user.identityData) payload.identityData = name;
    if (username !== user.username) payload.username = username;
    if (values.role && values.role !== user.role) payload.role = values.role;
    return payload;
  };

  const payload = buildPayload();
  const hasChanges = Object.keys(payload).length > 0;

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    onOpenChange(nextOpen);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // The user's own current username is not a duplicate of itself.
    const takenUsernames = new Set(knownUsernames);
    takenUsernames.delete(user.username.toLowerCase());

    const validationErrors = validateEditUserForm(values, takenUsernames);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0 || !hasChanges) return;

    mutate(
      { userId: user.userId, payload },
      {
        onSuccess: ({ data }) => {
          toast.success(
            data.changedFields.length > 0
              ? `Data akun "${data.user.username}" berhasil diperbarui.`
              : "Tidak ada perubahan data.",
          );
          onOpenChange(false);
        },
        onError: (apiError) => setErrors(mapApiErrorToFormErrors(apiError)),
      },
    );
  };

  // Show the server message only when it is not already mapped to a field.
  const hasFieldErrors = Object.values(errors).some(Boolean);
  const generalError = error && !hasFieldErrors ? error.message : null;

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Pengguna</DialogTitle>
          <DialogDescription>
            Ubah data profil atau role untuk akun &quot;{user.username}&quot;.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-user-name">Nama</Label>
            <InputGroup>
              <InputGroupInput
                id="edit-user-name"
                autoFocus
                autoComplete="off"
                placeholder="Masukkan nama lengkap"
                maxLength={NAME_MAX_LENGTH}
                value={values.identityData}
                onChange={(e) => setField("identityData", e.target.value)}
                aria-invalid={!!errors.identityData}
                disabled={isPending}
              />
            </InputGroup>
            {errors.identityData && (
              <p className="text-xs text-destructive">{errors.identityData}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-user-username">Username</Label>
            <InputGroup>
              <InputGroupInput
                id="edit-user-username"
                autoComplete="off"
                placeholder="Masukkan username"
                maxLength={USERNAME_MAX_LENGTH}
                value={values.username}
                onChange={(e) => setField("username", e.target.value)}
                aria-invalid={!!errors.username}
                disabled={isPending}
              />
            </InputGroup>
            {errors.username && (
              <p className="text-xs text-destructive">{errors.username}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-user-role">Role</Label>
            <Select
              items={roleOptions}
              value={values.role || null}
              onValueChange={(value) => setField("role", value as Role)}
              disabled={isPending || !!roleLockReason}
            >
              <SelectTrigger
                id="edit-user-role"
                className="w-full"
                aria-invalid={!!errors.role}
              >
                <SelectValue placeholder="Pilih role" />
              </SelectTrigger>
              <SelectContent>
                {roleOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {roleLockReason && (
              <p className="text-xs text-muted-foreground">{roleLockReason}</p>
            )}
            {errors.role && (
              <p className="text-xs text-destructive">{errors.role}</p>
            )}
          </div>

          {generalError && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {generalError}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending || !hasChanges}>
              {isPending ? <Spinner /> : <SaveIcon />}
              {isPending ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
