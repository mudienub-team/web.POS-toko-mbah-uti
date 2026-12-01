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

/** Client-side validation. Returns an empty object when all values are valid. */
export function validateCreateUserForm(
  values: CreateUserFormValues,
  takenUsernames: ReadonlySet<string>,
): CreateUserFormErrors {
  const errors: CreateUserFormErrors = {};
  const name = values.identityData.trim();
  const username = values.username.trim();

  if (!name) {
    errors.identityData = "Nama wajib diisi.";
  } else if (name.length > NAME_MAX_LENGTH) {
    errors.identityData = `Nama maksimal ${NAME_MAX_LENGTH} karakter.`;
  }

  if (!username) {
    errors.username = "Username wajib diisi.";
  } else if (username.length < USERNAME_MIN_LENGTH) {
    errors.username = `Username minimal ${USERNAME_MIN_LENGTH} karakter.`;
  } else if (username.length > USERNAME_MAX_LENGTH) {
    errors.username = `Username maksimal ${USERNAME_MAX_LENGTH} karakter.`;
  } else if (!USERNAME_PATTERN.test(username)) {
    errors.username =
      "Username hanya boleh berisi huruf, angka, titik, garis bawah, dan strip.";
  } else if (takenUsernames.has(username.toLowerCase())) {
    errors.username = "Username sudah dipakai. Gunakan username lain.";
  }

  if (!values.password) {
    errors.password = "Password wajib diisi.";
  } else if (values.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Password minimal ${PASSWORD_MIN_LENGTH} karakter.`;
  }

  if (!values.role) errors.role = "Role wajib dipilih.";

  return errors;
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
