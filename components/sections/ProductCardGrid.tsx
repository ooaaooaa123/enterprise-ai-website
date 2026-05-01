import { Link } from "@/lib/i18n/navigation";
import Badge from "@/components/ui/Badge";
import { FadeInStagger, FadeInItem } from "@/components/ui/FadeIn";
import type { ProductMeta } from "@/types/product";
import type { Locale } from "@/types/common";

interface ProductCardGridProps {
  products: ProductMeta[];
  locale: Locale;
  learnMoreLabel: string;
}

export default function ProductCardGrid({
  products,
  locale,
  learnMoreLabel,
}: ProductCardGridProps) {
  return (
    <FadeInStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <FadeInItem key={product.slug}>
          <Link
            href={`/products/${product.slug}`}
            className="group flex flex-col h-full p-6 bg-white/[0.03] rounded-2xl border border-white/[0.08] hover:border-blue-500/40 hover:bg-white/[0.05] transition-all duration-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.1)]"
          >
            <div className="flex flex-wrap gap-2 mb-4">
              {product.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
            <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
              {product.name[locale]}
            </h3>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed flex-1">
              {product.tagline[locale]}
            </p>
            <span className="mt-4 text-sm font-medium text-blue-400 group-hover:underline">
              {learnMoreLabel} →
            </span>
          </Link>
        </FadeInItem>
      ))}
    </FadeInStagger>
  );
}
