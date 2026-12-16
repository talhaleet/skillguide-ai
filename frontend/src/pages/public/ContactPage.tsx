import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, ChevronDown } from "lucide-react";
import { api, extractApiError } from "../../services/api";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name."),
  email: z.string().email("Please enter a valid email address."),
  category: z.enum(["general", "support", "feedback", "partnership"]),
  subject: z.string().min(3, "Please enter a subject."),
  message: z.string().min(10, "Message must be at least 10 characters."),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const faqs = [
  {
    q: "How does onboarding personalize to my level?",
    a: "A short 6-question check sets your initial level, and guidance adjusts naturally as you use the workspace.",
  },
  {
    q: "Can I turn off personalization or hide the guide?",
    a: "Yes. You can hide the guide from the top bar or manage tracking preferences anytime in Settings.",
  },
  {
    q: "Is my private text or password ever tracked?",
    a: "No. Passwords and private form inputs are never recorded.",
  },
];

export function ContactPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{ id: string; message: string } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { category: "general" },
  });

  async function onSubmit(values: ContactFormValues) {
    setServerError(null);
    setSubmittedInfo(null);
    try {
      const { data } = await api.post<{ id: string; message: string }>("/contact", values);
      setSubmittedInfo(data);
      reset();
    } catch (err) {
      setServerError(extractApiError(err, "Unable to send your message right now."));
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="max-w-xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">Contact</span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">Get in touch</h1>
        <p className="mt-2 text-sm text-zinc-600">Questions or feedback? Send us a message below.</p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs lg:col-span-2">
          {serverError && (
            <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {serverError}
            </div>
          )}

          {submittedInfo && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium">{submittedInfo.message}</p>
                <p className="mt-1 font-mono text-xs text-teal-700">Ref: {submittedInfo.id}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-xs font-medium text-zinc-700">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  {...register("name")}
                  className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
                  placeholder="Enter your name"
                />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-medium text-zinc-700">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  {...register("email")}
                  className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
                  placeholder="name@example.com"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="category" className="block text-xs font-medium text-zinc-700">
                  Topic
                </label>
                <select
                  id="category"
                  {...register("category")}
                  className="mt-1 block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-zinc-900 focus:border-teal-600 focus:outline-none"
                >
                  <option value="general">General</option>
                  <option value="feedback">Feedback</option>
                  <option value="support">Support</option>
                  <option value="partnership">Teams</option>
                </select>
              </div>

              <div>
                <label htmlFor="subject" className="block text-xs font-medium text-zinc-700">
                  Subject
                </label>
                <input
                  id="subject"
                  type="text"
                  {...register("subject")}
                  className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
                  placeholder="Brief subject"
                />
                {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="message" className="block text-xs font-medium text-zinc-700">
                Message
              </label>
              <textarea
                id="message"
                rows={4}
                {...register("message")}
                className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
                placeholder="Write your message..."
              />
              {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
            >
              {isSubmitting ? "Sending..." : "Send message"}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900">Common questions</h2>
          <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200/80 bg-white px-5 py-2 shadow-xs">
            {faqs.map((item, idx) => (
              <div key={item.q} className="py-3">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  aria-expanded={openFaq === idx}
                  className="flex w-full items-center justify-between gap-2 text-left text-xs font-medium text-zinc-900"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && <p className="mt-2 text-xs leading-relaxed text-zinc-600">{item.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
