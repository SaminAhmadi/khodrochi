export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl rounded-2xl border border-line bg-card p-8 text-center shadow-xs">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-soft px-3.5 py-1 text-xs font-semibold text-blue">
          خودروچی • فاز ۱
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          دنبال چه ماشینی می‌گردی؟
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          زیرساخت اولیه پروژه آماده است (Next.js، TypeScript، Tailwind CSS، Zod،
          OpenRouter SDK و Framer Motion).
        </p>
      </div>
    </main>
  );
}
