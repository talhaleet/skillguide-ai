interface SectionPlaceholderPageProps {
  title: string;
  description: string;
  phaseLabel: string;
}

export function SectionPlaceholderPage({ title, description, phaseLabel }: SectionPlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
          {phaseLabel}
        </span>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>
    </div>
  );
}
