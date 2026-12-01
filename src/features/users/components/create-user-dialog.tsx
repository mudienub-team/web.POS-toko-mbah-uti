import { useState, type FormEvent } from "react";
import { EyeIcon, EyeOffIcon, UserPlusIcon } from "lucide-react";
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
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
import type { Role } from "@/features/auth/types";
import {
  ASSIGNABLE_ROLES,
  NAME_MAX_LENGTH,
  USERNAME_MAX_LENGTH,
} from "../constants";
import { useCreateUser } from "../hooks/use-create-user";
import {
  EMPTY_FORM_VALUES,
  mapApiErrorToFormErrors,
  validateCreateUserForm,
  type CreateUserFormErrors,
  type CreateUserFormValues,
} from "../validation";

/** Role choices for the select, in display order. */
const ROLE_OPTIONS = ASSIGNABLE_ROLES.map((role) => ({
  value: role,
  label: ROLE_LABEL[role],
}));

type CreateUserDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Usernames already loaded in the table (lowercase), for an instant duplicate check. */
  knownUsernames: ReadonlySet<string>;
};

export function CreateUserDialog({
  open,
  onOpenChange,
  knownUsernames,
}: CreateUserDialogProps) {
  const [values, setValues] = useState<CreateUserFormValues>(EMPTY_FORM_VALUES);
  const [errors, setErrors] = useState<CreateUserFormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const { mutate, isPending, error } = useCreateUser();

  const setField = <K extends keyof CreateUserFormValues>(
    field: K,
    value: CreateUserFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    // Clear the message of a field as soon as the user edits it.
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    if (!nextOpen) {
      // Reset the form so it is clean the next time it opens.
      setValues(EMPTY_FORM_VALUES);
      setErrors({});
      setShowPassword(false);
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateCreateUserForm(values, knownUsernames);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    mutate(
      {
        identityData: values.identityData.trim(),
        username: values.username.trim(),
        password: values.password,
        role: values.role as Role,
      },
      {
        onSuccess: ({ data }) => {
          toast.success(`Akun "${data.user.username}" berhasil ditambahkan.`);
          handleOpenChangeAfterSuccess();
        },
        onError: (apiError) => setErrors(mapApiErrorToFormErrors(apiError)),
      },
    );
  };

  // The pending flag is still true inside onSuccess, so reset and close directly.
  const handleOpenChangeAfterSuccess = () => {
    setValues(EMPTY_FORM_VALUES);
    setErrors({});
    setShowPassword(false);
    onOpenChange(false);
  };

  // Show the server message only when it is not already mapped to a field.
  const hasFieldErrors = Object.values(errors).some(Boolean);
  const generalError = error && !hasFieldErrors ? error.message : null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Pengguna Baru</DialogTitle>
          <DialogDescription>
            Isi data akun, lalu pilih role yang sesuai.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-2">
            <Label htmlFor="user-name">Nama</Label>
            <InputGroup>
              <InputGroupInput
                id="user-name"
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
            <Label htmlFor="user-username">Username</Label>
            <InputGroup>
              <InputGroupInput
                id="user-username"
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
            <Label htmlFor="user-password">Password</Label>
            <InputGroup>
              <InputGroupInput
                id="user-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                value={values.password}
                onChange={(e) => setField("password", e.target.value)}
                aria-invalid={!!errors.password}
                disabled={isPending}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="user-role">Role</Label>
            <Select
              items={ROLE_OPTIONS}
              value={values.role || null}
              onValueChange={(value) => setField("role", value as Role)}
              disabled={isPending}
            >
              <SelectTrigger
                id="user-role"
                className="w-full"
                aria-invalid={!!errors.role}
              >
                <SelectValue placeholder="Pilih role" />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
            <Button type="submit" disabled={isPending}>
              {isPending ? <Spinner /> : <UserPlusIcon />}
              {isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
