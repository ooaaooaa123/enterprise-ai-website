import { Link } from "@/lib/i18n/navigation";
import { FadeIn } from "@/components/ui/FadeIn";

interface CtaBannerProps {
  title: string;
  subtitle: string;
  buttonLabel: string;
  href?: string;
}

export default function CtaBanner({
  title,
  subtitle,
  buttonLabel,
  href = "/contact",
}: CtaBannerProps) {
  return (
    <section className="relative bg-[#050505] border-t border-white/[0.06] py-24 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />
      <FadeIn
        scale
        className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
      >
        <h2 className="text-3xl font-bold text-white">{title}</h2>
        <p className="mt-4 text-lg text-slate-400">{subtitle}</p>
        <Link
          href={href}
          className="mt-8 inline-flex px-8 py-3.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500 transition-all shadow-[0_0_30px_rgba(59,130,246,0.4)] hover:shadow-[0_0_40px_rgba(59,130,246,0.6)]"
        >
          {buttonLabel}
        </Link>
      </FadeIn>
    </section>
  );
}
