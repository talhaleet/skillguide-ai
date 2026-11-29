import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, ChevronDown, Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { api, extractApiError } from "../../services/api";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name (at least 2 characters)."),
  email: z.string().email("Please enter a valid email address."),
  category: z.enum(["general", "hci_study", "support", "feedback", "partnership"]),
  subject: z.string().min(3, "Subject must be at least 3 characters."),
  message: z.string().min(10, "Message must be at least 10 characters."),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const faqs = [
  {
    q: "How can I participate in the HCI usability evaluation?",
    a: "Select 'HCI Usability Study' in the category dropdown and send us a note. Sessions take 15–20 minutes and all responses are anonymized.",
  },
  {
    q: "What data does SkillGuide AI track inside TaskFlow?",
    a: "Only structural interaction events (page visits, feature usage, task duration, errors, and help requests) when consent is enabled. Passwords and private form text are never recorded.",
  },
  {
    q: "Does the application require an external AI API key to work?",
    a: "No. Skill estimation, assessment scoring, and contextual tutorials run deterministically on FastAPI + Neon PostgreSQL with automatic fallbacks.",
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
    defaultValues: {
      category: "general",
    },
  });

  async function onSubmit(values: ContactFormValues) {
    setServerError(null);
    setSubmittedInfo(null);
    try {
      const { data } = await api.post<{ id: string; message: string }>("/contact", values);
      setSubmittedInfo(data);
      reset();
    } catch (err) {
      setServerError(extractApiError(err, "Unable to send your message right now. Please try again."));
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-800">Contact Us</span>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Get in touch with the SkillGuide AI team
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Have a question about TaskFlow, want to volunteer for our HCI usability study, or found a bug? Send us a
          message directly below—submissions are stored in our database.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {/* Working Contact Form */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-2">
          {serverError && (
            <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {serverError}
            </div>
          )}

          {submittedInfo && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-800"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium">{submittedInfo.message}</p>
                <p className="mt-1 font-mono text-xs text-green-700">Reference ID: {submittedInfo.id}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  {...register("name")}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  placeholder="Your name"
                />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  {...register("email")}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  placeholder="you@university.edu"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-slate-700">
                  Topic
                </label>
                <select
                  id="category"
                  {...register("category")}
                  className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="general">General Inquiry</option>
                  <option value="hci_study">HCI Usability Study</option>
                  <option value="feedback">Product Feedback</option>
                  <option value="support">Technical Support</option>
                  <option value="partnership">Academic Collaboration</option>
                </select>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-slate-700">
                  Subject
                </label>
                <input
                  id="subject"
                  type="text"
                  {...register("subject")}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  placeholder="How can we help?"
                />
                {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-slate-700">
                Message
              </label>
              <textarea
                id="message"
                rows={5}
                {...register("message")}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                placeholder="Share details about your question, feedback, or study availability..."
              />
              {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-blue-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {isSubmitting ? "Sending message..." : "Send message"}
            </button>
          </form>
        </div>

        {/* Info & Interactive FAQ */}
        <div className="space-y-5">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">Project Channels</h2>
            <div className="mt-3 space-y-3 text-xs text-slate-600">
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 text-blue-900" aria-hidden="true" />
                <div>
                  <p className="font-medium text-slate-900">HCI Research Team</p>
                  <p>PUCIT Human Computer Interaction — Project #23</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MessageSquare className="mt-0.5 h-4 w-4 text-blue-900" aria-hidden="true" />
                <div>
                  <p className="font-medium text-slate-900">Response Handling</p>
                  <p>Messages are persisted directly to Neon PostgreSQL with a confirmation reference ID.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-blue-900" aria-hidden="true" />
                <div>
                  <p className="font-medium text-slate-900">Privacy</p>
                  <p>Contact submissions are never shared with third parties.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">Frequently Asked Questions</h2>
            <div className="mt-3 divide-y divide-slate-100">
              {faqs.map((item, idx) => (
                <div key={item.q} className="py-2.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    aria-expanded={openFaq === idx}
                    className="flex w-full items-center justify-between gap-2 text-left text-xs font-medium text-slate-900"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        openFaq === idx ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaq === idx && <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
