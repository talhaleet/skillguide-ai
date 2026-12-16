import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { AuthLayout } from "../../layouts/AuthLayout";
import { authService } from "../../services/authService";
import { extractApiError } from "../../services/api";

const schema = z.object({
  token: z.string().min(10, "Enter a valid reset token."),
  new_password: z.string().min(8, "Password must be at least 8 characters."),
});

type FormValues = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { token: searchParams.get("token") ?? "" },
  });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    setSuccessMsg(null);
    try {
      const res = await authService.resetPassword(values.token, values.new_password);
      setSuccessMsg(res.message);
    } catch (err) {
      setServerError(extractApiError(err, "Unable to reset password."));
    }
  }

  return (
    <AuthLayout title="New password" subtitle="Choose a new password for your account">
      {serverError && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {serverError}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-sm text-teal-900"
        >
          {successMsg}{" "}
          <Link to="/login" className="font-medium underline">
            Sign in
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="token" className="block text-xs font-medium text-zinc-700">
            Reset token
          </label>
          <input
            id="token"
            type="text"
            {...register("token")}
            className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
            placeholder="Paste reset token"
          />
          {errors.token && <p className="mt-1 text-xs text-red-600">{errors.token.message}</p>}
        </div>

        <div>
          <label htmlFor="new_password" className="block text-xs font-medium text-zinc-700">
            New password
          </label>
          <div className="relative mt-1">
            <input
              id="new_password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              {...register("new_password")}
              className="block w-full rounded-xl border border-stone-300 py-2 pl-3.5 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
              placeholder="At least 8 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 hover:text-zinc-700"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.new_password && <p className="mt-1 text-xs text-red-600">{errors.new_password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
        >
          {isSubmitting ? "Updating..." : "Update password"}
        </button>
      </form>
    </AuthLayout>
  );
}
