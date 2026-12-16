import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../contexts/AuthContext";
import { extractApiError } from "../services/api";

const profileSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters."),
  job_role: z.string().max(100),
  tracking_consent: z.boolean(),
  assistant_visible: z.boolean(),
  notifications_enabled: z.boolean(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user?.profile.full_name ?? "",
      job_role: user?.profile.job_role ?? "",
      tracking_consent: user?.profile.tracking_consent ?? true,
      assistant_visible: user?.profile.assistant_visible ?? true,
      notifications_enabled: user?.profile.notifications_enabled ?? true,
    },
  });

  async function onSubmit(values: ProfileFormValues) {
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await updateProfile(values);
      setStatusMsg("Settings saved.");
    } catch (err) {
      setErrorMsg(extractApiError(err, "Failed to save settings."));
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Settings</h1>
        <p className="mt-0.5 text-sm text-zinc-500">Manage your profile and preferences.</p>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div role="status" className="rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-sm text-teal-900">
          {statusMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs"
        noValidate
      >
        <div>
          <label htmlFor="full_name" className="block text-xs font-medium text-zinc-700">
            Full name
          </label>
          <input
            id="full_name"
            type="text"
            {...register("full_name")}
            placeholder="Full name"
            className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
          />
          {errors.full_name && <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>}
        </div>

        <div>
          <label htmlFor="job_role" className="block text-xs font-medium text-zinc-700">
            Role
          </label>
          <input
            id="job_role"
            type="text"
            {...register("job_role")}
            placeholder="Your role"
            className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
          />
        </div>

        <fieldset className="space-y-3.5 border-t border-stone-200/80 pt-5">
          <legend className="text-sm font-semibold text-zinc-900">Preferences</legend>

          <label className="flex items-start gap-2.5 text-sm text-zinc-700">
            <input
              type="checkbox"
              {...register("tracking_consent")}
              className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-teal-700"
            />
            <span>
              <span className="font-medium text-zinc-900">Adaptive personalization</span>
              <span className="block text-xs text-zinc-500">Adjust tips based on your workspace activity.</span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-sm text-zinc-700">
            <input
              type="checkbox"
              {...register("assistant_visible")}
              className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-teal-700"
            />
            <span>
              <span className="font-medium text-zinc-900">Show guide by default</span>
              <span className="block text-xs text-zinc-500">Keep the quick guide visible when opening pages.</span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-sm text-zinc-700">
            <input
              type="checkbox"
              {...register("notifications_enabled")}
              className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-teal-700"
            />
            <span>
              <span className="font-medium text-zinc-900">Notifications</span>
              <span className="block text-xs text-zinc-500">Receive task and workspace updates.</span>
            </span>
          </label>
        </fieldset>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
