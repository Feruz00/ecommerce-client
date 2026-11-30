import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronRight, ChevronLeft } from "lucide-react";

function getName(cat, lang = "tm") {
  return (
    cat?.translations?.[lang]?.name ||
    cat?.translations?.en?.name ||
    cat?.name ||
    cat?.slug ||
    ""
  );
}

export default function MegaMenu({ open, categories = [], onClose, onSelect }) {
  const { t, i18n } = useTranslation();

  const currentLanguage = (
    i18n.resolvedLanguage ||
    i18n.language ||
    "tm"
  ).split("-")[0];

  const roots = useMemo(
    () =>
      [...categories]
        .filter((cat) => !cat.parent_id)
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)),
    [categories],
  );

  const [activeId, setActiveId] = useState(null);
  const [mobileView, setMobileView] = useState(false);

  useEffect(() => {
    if (!roots.length) {
      setActiveId(null);
      return;
    }

    if (!roots.some((cat) => cat.id === activeId)) {
      setActiveId(roots[0].id);
    }
  }, [roots, activeId]);

  useEffect(() => {
    if (!open) {
      setMobileView(false);
    }
  }, [open]);

  const active = roots.find((cat) => cat.id === activeId) || roots[0];

  const children = active?.children || [];

  const handleSelect = () => {
    onSelect?.();
    onClose?.();
    setMobileView(false);
  };

  const categoryLinkClass =
    "block min-w-0 break-words [overflow-wrap:anywhere] text-sm leading-6 text-slate-600 transition-colors hover:text-primary";

  if (!open) return null;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="
        absolute left-0 top-[calc(100%+8px)] z-[200]
        w-[min(680px,calc(100vw-24px))]
        overflow-hidden rounded-xl border border-slate-200
        bg-white shadow-xl
        md:top-[calc(100%+12px)]
      "
    >
      {/* DESKTOP AND TABLET */}
      <div className="hidden sm:grid sm:grid-cols-[minmax(145px,190px)_minmax(0,1fr)] md:grid-cols-[220px_minmax(0,1fr)]">
        {/* CATEGORY SIDEBAR */}
        <div className="max-h-[min(70vh,560px)] overflow-y-auto border-r border-slate-200 bg-slate-50">
          <div className="border-b border-slate-200 px-4 py-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t("nav.categories")}
            </h3>
          </div>

          <ul className="py-2">
            {roots.map((cat) => {
              const isActive = active?.id === cat.id;

              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveId(cat.id)}
                    onFocus={() => setActiveId(cat.id)}
                    onClick={() => setActiveId(cat.id)}
                    className={`
                      flex w-full min-w-0 items-center justify-between
                      gap-2 px-3 py-3 text-left text-sm
                      font-medium leading-5 transition-colors md:px-4
                      ${
                        isActive
                          ? "bg-white text-primary"
                          : "text-slate-700 hover:bg-white hover:text-primary"
                      }
                    `}
                  >
                    <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                      {getName(cat, currentLanguage)}
                    </span>

                    <ChevronRight
                      size={16}
                      className="shrink-0 text-slate-400"
                    />
                  </button>
                </li>
              );
            })}

            {!roots.length && (
              <li className="px-4 py-4 text-sm text-slate-500">
                {t("megaMenu.noCategories")}
              </li>
            )}
          </ul>
        </div>

        {/* CATEGORY CONTENT */}
        <div className="max-h-[min(70vh,560px)] min-w-0 overflow-y-auto p-4 md:p-6">
          {/* ACTIVE CATEGORY */}
          {active && (
            <div className="mb-5 border-b border-slate-100 pb-4">
              <Link
                to={`/products?category=${active.id}`}
                onClick={handleSelect}
                className="block break-words text-base font-bold leading-6 text-slate-900 transition-colors hover:text-primary md:text-lg"
              >
                {getName(active, currentLanguage)}
              </Link>

              <Link
                to={`/products?category=${active.id}`}
                onClick={handleSelect}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                {t("footer.allProducts")}
                <ChevronRight size={14} />
              </Link>
            </div>
          )}

          {/* SUBCATEGORIES */}
          <section>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("nav.categories")}
            </h4>

            {children.length > 0 ? (
              <ul className="grid grid-cols-1 gap-x-5 gap-y-2 md:grid-cols-2">
                {children.map((sub) => (
                  <li key={sub.id} className="min-w-0">
                    <Link
                      to={`/products?category=${sub.id}`}
                      onClick={handleSelect}
                      className={categoryLinkClass}
                    >
                      {getName(sub, currentLanguage)}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-6 text-slate-400">
                {t("megaMenu.noSubcategories")}
              </p>
            )}
          </section>

          {/* QUICK LINKS */}
          <section className="mt-6 border-t border-slate-100 pt-4">
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("megaMenu.quickLinks")}
            </h4>

            <div className="flex flex-wrap gap-x-5 gap-y-3">
              <Link
                to="/products?featured=true"
                onClick={handleSelect}
                className="text-sm font-medium text-slate-600 hover:text-primary"
              >
                {t("footer.bestSellers")}
              </Link>

              <Link
                to="/products"
                onClick={handleSelect}
                className="text-sm font-medium text-slate-600 hover:text-primary"
              >
                {t("footer.allProducts")}
              </Link>
            </div>
          </section>
        </div>
      </div>

      {/* MOBILE */}
      <div className="sm:hidden">
        {!mobileView ? (
          <div className="max-h-[min(70vh,600px)] overflow-y-auto">
            {/* CATEGORY TITLE */}
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t("nav.categories")}
              </h3>
            </div>

            {/* ROOT CATEGORIES */}
            {roots.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveId(cat.id);
                  setMobileView(true);
                }}
                className="flex w-full min-w-0 items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 text-left transition-colors hover:bg-slate-50"
              >
                <span className="min-w-0 flex-1 break-words text-sm font-medium leading-6 text-slate-700 [overflow-wrap:anywhere]">
                  {getName(cat, currentLanguage)}
                </span>

                <ChevronRight size={18} className="shrink-0 text-slate-400" />
              </button>
            ))}

            {!roots.length && (
              <p className="px-4 py-4 text-sm text-slate-500">
                {t("megaMenu.noCategories")}
              </p>
            )}

            {/* QUICK LINKS */}
            <div className="bg-slate-50 p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                {t("megaMenu.quickLinks")}
              </h4>

              <div className="flex flex-col gap-3">
                <Link
                  to="/products?featured=true"
                  onClick={handleSelect}
                  className="text-sm font-medium text-slate-700 hover:text-primary"
                >
                  {t("footer.bestSellers")}
                </Link>

                <Link
                  to="/products"
                  onClick={handleSelect}
                  className="text-sm font-medium text-slate-700 hover:text-primary"
                >
                  {t("footer.allProducts")}
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-h-[min(70vh,600px)] overflow-y-auto">
            {/* BACK BUTTON */}
            <button
              type="button"
              onClick={() => setMobileView(false)}
              className="flex w-full items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600 hover:text-primary"
            >
              <ChevronLeft size={18} />
              {t("nav.categories")}
            </button>

            {/* ACTIVE CATEGORY */}
            {active && (
              <div className="border-b border-slate-100 px-4 py-4">
                <Link
                  to={`/products?category=${active.id}`}
                  onClick={handleSelect}
                  className="block break-words text-base font-bold leading-6 text-primary"
                >
                  {getName(active, currentLanguage)}
                </Link>

                <Link
                  to={`/products?category=${active.id}`}
                  onClick={handleSelect}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-primary"
                >
                  {t("footer.allProducts")}
                  <ChevronRight size={14} />
                </Link>
              </div>
            )}

            {/* SUBCATEGORIES */}
            <div className="p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                {t("nav.categories")}
              </h4>

              {children.length > 0 ? (
                <ul className="space-y-3">
                  {children.map((sub) => (
                    <li key={sub.id}>
                      <Link
                        to={`/products?category=${sub.id}`}
                        onClick={handleSelect}
                        className={categoryLinkClass}
                      >
                        {getName(sub, currentLanguage)}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-400">
                  {t("megaMenu.noSubcategories")}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
