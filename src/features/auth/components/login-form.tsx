import { useState, type FormEvent } from "react";
import { EyeIcon, EyeOffIcon, LogInIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { getSessionConflict, type SessionConflict } from "../session-conflict";
import { useLogin } from "../hooks/use-login";
import { SessionConflictDialog } from "./session-conflict-dialog";

type FieldErrors = { username?: string; password?: string };

export function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [conflict, setConflict] = useState<SessionConflict | null>(null);
  const [conflictOpen, setConflictOpen] = useState(false);
  const { mutate, isPending, error } = useLogin();

  const submitLogin = () => {
    mutate(
      { username: username.trim(), password },
      {
        onError: (loginError) => {
          // HTTP 409: show the dedicated dialog instead of the generic inline error.
          const sessionConflict = getSessionConflict(loginError);
          if (sessionConflict) {
            setConflict(sessionConflict);
            setConflictOpen(true);
          } else {
            // Other failures (e.g. wrong password on retry) show the inline error instead.
            setConflictOpen(false);
          }
        },
      },
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const next: FieldErrors = {};
    if (!username.trim()) next.username = "Username wajib diisi.";
    if (!password) next.password = "Password wajib diisi.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    submitLogin();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="username">Username</Label>
        <InputGroup>
          <InputGroupInput
            id="username"
            name="username"
            autoComplete="username"
            autoFocus
            placeholder="Masukkan username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            aria-invalid={!!errors.username}
            disabled={isPending}
          />
        </InputGroup>
        {errors.username && (
          <p className="text-xs text-destructive">{errors.username}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <InputGroup>
          <InputGroupInput
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!errors.password}
            disabled={isPending}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password}</p>
        )}
      </div>

      {error && !getSessionConflict(error) && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error.message}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? <Spinner /> : <LogInIcon />}
        {isPending ? "Memproses..." : "Masuk"}
      </Button>

      <SessionConflictDialog
        open={conflictOpen}
        onOpenChange={setConflictOpen}
        conflict={conflict}
        onRetry={submitLogin}
        isRetrying={isPending}
      />
    </form>
  );
}
