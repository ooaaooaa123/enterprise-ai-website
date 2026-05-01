import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types/common";
import {
  getAllSolutionSlugs,
  getSolutionBySlug,
  getAllSolutionMetas,
} from "@/lib/solutions";
import { getAllProductMetas } from "@/lib/products";
import { routing } from "@/lib/i18n/routing";
import { compileMdxContent } from "@/lib/mdx";
import { Link } from "@/lib/i18n/navigation";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  const slugs = getAllSolutionSlugs();
  return routing.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const solution = getSolutionBySlug(slug);
  if (!solution) return { title: "Not Found" };
  const loc = locale as Locale;
  return {
    title: solution.title[loc],
    description: solution.description[loc],
    alternates: {
      canonical: `/${locale}/solutions/${slug}`,
      languages: { zh: `/zh/solutions/${slug}`, en: `/en/solutions/${slug}` },
    },
  };
}

export default async function SolutionDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const solution = getSolutionBySlug(slug);
  if (!solution) notFound();

  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "solutions" });

  const loc = locale as Locale;
  const content = await compileMdxContent(solution.content);
  const allProducts = getAllProductMetas();
  const related = allProducts.filter((p) =>
    solution.relatedProducts.includes(p.slug),
  );

  return (
    <div className="py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/solutions"
          className="inline-flex items-center text-sm text-blue-400 hover:text-blue-300 mb-8"
        >
          ← {common("backToList")}
        </Link>

        <h1 className="text-4xl font-bold text-white mb-4">
          {solution.title[loc]}
        </h1>
        <p className="text-xl text-slate-400 mb-12">
          {solution.description[loc]}
        </p>

        <div className="prose max-w-none mb-16">{content}</div>

        {related.length > 0 && (
          <section className="border-t border-white/[0.08] pt-12">
            <h2 className="text-2xl font-bold text-slate-100 mb-6">
              {t("relatedProducts")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((p) => (
                <Link
                  key={p.slug}
                  href={`/products/${p.slug}`}
                  className="p-4 rounded-xl border border-white/[0.08] hover:border-blue-500/40 hover:bg-white/[0.05] transition-all group"
                >
                  <div className="font-medium text-slate-200 group-hover:text-blue-400 transition-colors">
                    {p.name[loc]}
                  </div>
                  <div className="text-sm text-slate-500 mt-1">
                    {p.tagline[loc]}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
