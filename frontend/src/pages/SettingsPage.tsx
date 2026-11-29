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
      setErrorMsg(extractApiError(err, "Failed to update settings."));
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-xl font-semibold text-slate-900">Profile &amp; Workspace Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Update your profile details, onboarding assistant visibility, and interaction tracking preferences.
        </p>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div role="status" className="rounded-md border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-800">
          {statusMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-lg border border-slate-200 bg-white p-6"
        noValidate
      >
        <div>
          <label htmlFor="full_name" className="block text-sm font-medium text-slate-700">
            Full name
          </label>
          <input
            id="full_name"
            type="text"
            {...register("full_name")}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          {errors.full_name && <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>}
        </div>

        <div>
          <label htmlFor="job_role" className="block text-sm font-medium text-slate-700">
            Role
          </label>
          <input
            id="job_role"
            type="text"
            {...register("job_role")}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <fieldset className="space-y-3 border-t border-slate-200 pt-4">
          <legend className="text-sm font-semibold text-slate-900">Onboarding &amp; Privacy Controls</legend>

          <label className="flex items-start gap-2.5 text-sm text-slate-700">
            <input type="checkbox" {...register("tracking_consent")} className="mt-1 h-4 w-4 rounded border-slate-300" />
            <span>
              <span className="font-medium text-slate-900">Allow interaction tracking</span>
              <span className="block text-xs text-slate-500">
                Tracks feature usage, task duration, errors, and help requests to refine your skill level. Never stores
                passwords or sensitive form inputs.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-sm text-slate-700">
            <input type="checkbox" {...register("assistant_visible")} className="mt-1 h-4 w-4 rounded border-slate-300" />
            <span>
              <span className="font-medium text-slate-900">Show onboarding assistant by default</span>
              <span className="block text-xs text-slate-500">
                You can always dismiss or re-open the contextual assistant from the top bar.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-sm text-slate-700">
            <input type="checkbox" {...register("notifications_enabled")} className="mt-1 h-4 w-4 rounded border-slate-300" />
            <span>
              <span className="font-medium text-slate-900">Workspace notifications</span>
              <span className="block text-xs text-slate-500">
                Receive updates for task assignments and skill-level transitions.
              </span>
            </span>
          </label>
        </fieldset>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
