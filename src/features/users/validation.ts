import { ApiError } from "@/lib/axios";
import type { Role } from "@/features/auth/types";
import {
  NAME_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_PATTERN,
} from "./constants";

export interface CreateUserFormValues {
  identityData: string;
  username: string;
  password: string;
  role: Role | "";
}

export type CreateUserFormErrors = Partial<
  Record<keyof CreateUserFormValues, string>
>;

export const EMPTY_FORM_VALUES: CreateUserFormValues = {
  identityData: "",
  username: "",
  password: "",
  role: "",
};

function validateName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return "Nama wajib diisi.";
  if (name.length > NAME_MAX_LENGTH) {
    return `Nama maksimal ${NAME_MAX_LENGTH} karakter.`;
  }
}

function validateUsername(
  value: string,
  takenUsernames: ReadonlySet<string>,
): string | undefined {
  const username = value.trim();
  if (!username) return "Username wajib diisi.";
  if (username.length < USERNAME_MIN_LENGTH) {
    return `Username minimal ${USERNAME_MIN_LENGTH} karakter.`;
  }
  if (username.length > USERNAME_MAX_LENGTH) {
    return `Username maksimal ${USERNAME_MAX_LENGTH} karakter.`;
  }
  if (!USERNAME_PATTERN.test(username)) {
    return "Username hanya boleh berisi huruf, angka, titik, garis bawah, dan strip.";
  }
  if (takenUsernames.has(username.toLowerCase())) {
    return "Username sudah dipakai. Gunakan username lain.";
  }
}

/** Removes undefined entries so an empty result means "valid". */
function compactErrors(errors: CreateUserFormErrors): CreateUserFormErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message),
  ) as CreateUserFormErrors;
}

/** Client-side validation for the create form. Returns an empty object when valid. */
export function validateCreateUserForm(
  values: CreateUserFormValues,
  takenUsernames: ReadonlySet<string>,
): CreateUserFormErrors {
  let passwordError: string | undefined;
  if (!values.password) passwordError = "Password wajib diisi.";
  else if (values.password.length < PASSWORD_MIN_LENGTH) {
    passwordError = `Password minimal ${PASSWORD_MIN_LENGTH} karakter.`;
  }

  return compactErrors({
    identityData: validateName(values.identityData),
    username: validateUsername(values.username, takenUsernames),
    password: passwordError,
    role: values.role ? undefined : "Role wajib dipilih.",
  });
}

export type EditUserFormValues = Pick<
  CreateUserFormValues,
  "identityData" | "username" | "role"
>;

/**
 * Client-side validation for the edit form. `takenUsernames` must not contain
 * the username of the user being edited, otherwise keeping it would be rejected.
 */
export function validateEditUserForm(
  values: EditUserFormValues,
  takenUsernames: ReadonlySet<string>,
): CreateUserFormErrors {
  return compactErrors({
    identityData: validateName(values.identityData),
    username: validateUsername(values.username, takenUsernames),
    role: values.role ? undefined : "Role wajib dipilih.",
  });
}

/** Maps a backend error (409 duplicate / 400 field errors) onto form fields. */
export function mapApiErrorToFormErrors(error: unknown): CreateUserFormErrors {
  if (!(error instanceof ApiError)) return {};

  if (error.status === 409) {
    return { username: "Username sudah dipakai. Gunakan username lain." };
  }

  if (error.status === 400) {
    const details = (error.data?.data as { errors?: unknown } | undefined)
      ?.errors;
    if (!Array.isArray(details)) return {};

    const mapped: CreateUserFormErrors = {};
    for (const item of details as { field?: string; message?: string }[]) {
      if (
        item.field &&
        item.field in EMPTY_FORM_VALUES &&
        item.message &&
        !mapped[item.field as keyof CreateUserFormValues]
      ) {
        mapped[item.field as keyof CreateUserFormValues] = item.message;
      }
    }
    return mapped;
  }

  return {};
}
