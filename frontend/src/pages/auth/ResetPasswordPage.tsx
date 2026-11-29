import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthLayout } from "../../layouts/AuthLayout";
import { authService } from "../../services/authService";
import { extractApiError } from "../../services/api";

const schema = z.object({
  token: z.string().min(10, "Enter a valid reset token."),
  new_password: z.string().min(8, "New password must be at least 8 characters."),
});

type FormValues = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      token: searchParams.get("token") ?? "",
    },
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
    <AuthLayout title="Set a new password" subtitle="Choose a strong password for your TaskFlow account.">
      {serverError && (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {serverError}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-800"
        >
          {successMsg}{" "}
          <Link to="/login" className="font-medium underline">
            Sign in now
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="token" className="block text-sm font-medium text-slate-700">
            Reset token
          </label>
          <input
            id="token"
            type="text"
            {...register("token")}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          {errors.token && <p className="mt-1 text-xs text-red-600">{errors.token.message}</p>}
        </div>

        <div>
          <label htmlFor="new_password" className="block text-sm font-medium text-slate-700">
            New password
          </label>
          <input
            id="new_password"
            type="password"
            autoComplete="new-password"
            {...register("new_password")}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            placeholder="Minimum 8 characters"
          />
          {errors.new_password && <p className="mt-1 text-xs text-red-600">{errors.new_password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {isSubmitting ? "Updating..." : "Update password"}
        </button>
      </form>
    </AuthLayout>
  );
}
