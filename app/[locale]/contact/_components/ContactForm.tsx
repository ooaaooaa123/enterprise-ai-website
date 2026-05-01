"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

interface ContactFormProps {
  locale: string;
}

export default function ContactForm({ locale: _ }: ContactFormProps) {
  const t = useTranslations("contact.form");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    await new Promise((r) => setTimeout(r, 1000));
    setStatus("success");
  }

  if (status === "success") {
    return (
      <div className="p-6 bg-green-500/10 rounded-xl border border-green-500/20 text-green-400">
        {t("success")}
      </div>
    );
  }

  const inputCls =
    "w-full px-4 py-2.5 rounded-lg bg-white/[0.05] border border-white/[0.1] text-slate-200 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-colors";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">
            {t("name")}
          </label>
          <input
            type="text"
            required
            placeholder={t("namePlaceholder")}
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">
            {t("company")}
          </label>
          <input
            type="text"
            required
            placeholder={t("companyPlaceholder")}
            className={inputCls}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">
            {t("email")}
          </label>
          <input
            type="email"
            required
            placeholder={t("emailPlaceholder")}
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">
            {t("phone")}
          </label>
          <input
            type="tel"
            placeholder={t("phonePlaceholder")}
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-400 mb-1">
          {t("message")}
        </label>
        <textarea
          required
          rows={5}
          placeholder={t("messagePlaceholder")}
          className={`${inputCls} resize-none`}
        />
      </div>

      {status === "error" && (
        <p className="text-sm text-red-400">{t("error")}</p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500 transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === "submitting" ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}
