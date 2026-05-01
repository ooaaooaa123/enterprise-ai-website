import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types/common";
import {
  getAllProductSlugs,
  getProductBySlug,
  getAllProductMetas,
} from "@/lib/products";
import { routing } from "@/lib/i18n/routing";
import Badge from "@/components/ui/Badge";
import { Link } from "@/lib/i18n/navigation";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  const slugs = getAllProductSlugs();
  return routing.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Not Found" };
  return {
    title: product.name[locale as Locale],
    description: product.tagline[locale as Locale],
    openGraph: {
      title: product.name[locale as Locale],
      description: product.tagline[locale as Locale],
      url: `/${locale}/products/${slug}`,
    },
    alternates: {
      canonical: `/${locale}/products/${slug}`,
      languages: { zh: `/zh/products/${slug}`, en: `/en/products/${slug}` },
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const t = await getTranslations({ locale, namespace: "products" });
  const common = await getTranslations({ locale, namespace: "common" });

  const loc = locale as Locale;
  const allProducts = getAllProductMetas();
  const related = allProducts.filter((p) =>
    product.relatedProducts.includes(p.slug),
  );

  return (
    <div className="py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 返回 */}
        <Link
          href="/products"
          className="inline-flex items-center text-sm text-blue-400 hover:text-blue-300 mb-8"
        >
          ← {common("backToList")}
        </Link>

        {/* 头部 */}
        <div className="mb-12">
          <div className="flex flex-wrap gap-2 mb-4">
            {product.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
          <h1 className="text-4xl font-bold text-white">{product.name[loc]}</h1>
          <p className="mt-4 text-xl text-slate-400">{product.tagline[loc]}</p>
          <p className="mt-4 text-slate-400 leading-relaxed">
            {product.description[loc]}
          </p>
          <div className="mt-8 flex gap-4">
            <Link
              href="/contact"
              className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500 transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)]"
            >
              {common("getQuote")}
            </Link>
            <Link
              href="/contact"
              className="px-6 py-3 rounded-lg border border-white/[0.12] text-slate-300 font-semibold hover:bg-white/[0.06] hover:border-white/20 transition-all"
            >
              {common("bookDemo")}
            </Link>
          </div>
        </div>

        {/* 核心功能 */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-slate-100 mb-8">
            {t("features")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {product.features.map((feature) => (
              <div
                key={feature.title.zh}
                className="p-6 bg-white/[0.03] rounded-2xl border border-white/[0.08]"
              >
                <h3 className="font-semibold text-slate-200 mb-2">
                  {feature.title[loc]}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {feature.description[loc]}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 规格参数 */}
        {product.specs.length > 0 && (
          <section className="mb-16">
            <h2 className="text-2xl font-bold text-slate-100 mb-6">
              {t("specs")}
            </h2>
            <div className="overflow-hidden rounded-xl border border-white/[0.08]">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-white/[0.06]">
                  {product.specs.map((spec, i) => (
                    <tr
                      key={spec.label.zh}
                      className={i % 2 === 1 ? "bg-white/[0.02]" : ""}
                    >
                      <td className="px-6 py-3 font-medium text-slate-400 w-1/3">
                        {spec.label[loc]}
                      </td>
                      <td className="px-6 py-3 text-slate-300">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 相关产品 */}
        {related.length > 0 && (
          <section>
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
