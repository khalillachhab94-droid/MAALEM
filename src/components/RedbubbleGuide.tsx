import { REDBUBBLE_SPECS } from "../data/logos";
import { Language } from "../types/logo";

interface RedbubbleGuideProps {
  heading: string;
  subtitle: string;
  tipTitle: string;
  tipBody: string;
  language: Language;
}

const CHECKLIST_BY_LANG: Record<Language, { title: string; detail: string }[]> = {
  en: [
    {
      title: "01. Keep backgrounds transparent",
      detail:
        "Always export PNG with alpha transparency so apparel prints smoothly on black, navy, sage, and white garments without a white rectangle box.",
    },
    {
      title: "02. Avoid brands, celebrities & fan art",
      detail:
        "Never upload logos containing trademarked slogans, movie characters, sports clubs, or famous brands. Original geometric and animal mashups keep your shop safe.",
    },
    {
      title: "03. Target English search keywords",
      detail:
        "Use all 15 tag slots with natural phrases buyers actually type—such as subject + style + mood + recipient gift—instead of stuffing unrelated words.",
    },
    {
      title: "04. Test contrast on dark shirts first",
      detail:
        "Before hitting Publish, inspect every Redbubble product thumbnail. Adjust placement scale and disable products where the logo clips or loses contrast.",
    },
  ],
  darija: [
    {
      title: "01. Dima khalli l-khalfiya transparente",
      detail:
        "Telechargi PNG transparent bach l-logo y-ban n9i 3la t-shirt k7al ola byad bla dak l-moraba3 l-byad lli kay-khesser design.",
    },
    {
      title: "02. Ba3ed 3la l-marques w copyright",
      detail:
        "Ma t-7atch chakhssiyat dial aflam, anime, fira9 kora ola marques ma3roufin. Khdem b afkar jdida w handasiya bach l-compte dialek ma yt-sadch.",
    },
    {
      title: "03. 3ammar 15 tags b l-English",
      detail:
        "F Redbubble nas kay-qellbo b l-English. Kteb wasf mofid bhal: mawdou3 + style + l-alwan + fikra dial cadeau.",
    },
    {
      title: "04. Checki t-shirt k7al qbel ma t-ncher",
      detail:
        "Qbel ma t-cliqui Publish, chouf ga3 les produits f preview. T-akked bli l-logo bayn mzyan w m-centri.",
    },
  ],
  fr: [
    {
      title: "01. Garder un fond transparent",
      detail:
        "Exportez systématiquement vos fichiers en PNG transparent pour éviter l’apparition d’un carré blanc disgracieux sur les t-shirts foncés.",
    },
    {
      title: "02. Éviter toute marque déposée",
      detail:
        "Excluez les noms de marques, personnages protégés et slogans connus. Les créations originales assurent la pérennité de votre boutique.",
    },
    {
      title: "03. Remplir les 15 tags en anglais",
      detail:
        "Les acheteurs Redbubble recherchent majoritairement en anglais. Décrivez le sujet, le style graphique, la palette et l’occasion cadeau.",
    },
    {
      title: "04. Vérifier chaque produit avant publication",
      detail:
        "Inspectez l’aperçu sur textiles clairs et foncés, puis désactivez les supports où le motif perd en lisibilité ou en cadrage.",
    },
  ],
};

export function RedbubbleGuide({
  heading,
  subtitle,
  tipTitle,
  tipBody,
  language,
}: RedbubbleGuideProps) {
  const checklist = CHECKLIST_BY_LANG[language];

  return (
    <section id="guide" className="py-20 sm:py-24 border-t border-zinc-200/90 bg-[#FAFAFA]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 text-balance">
            {heading}
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 mt-2.5 leading-relaxed">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-14">
          {checklist.map((item) => (
            <div key={item.title} className="space-y-2.5 border-t border-zinc-300 pt-4">
              <h3 className="font-display text-base font-semibold text-zinc-950">{item.title}</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-zinc-950">
              Recommended print dimensions
            </h3>
            <span className="text-xs text-zinc-500">sRGB color space · 300 DPI ideal</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 bg-zinc-50/70">
                  <th className="py-3 px-6">Redbubble product</th>
                  <th className="py-3 px-6">Pixel size</th>
                  <th className="py-3 px-6">File format</th>
                  <th className="py-3 px-6">Placement note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/80 text-sm">
                {REDBUBBLE_SPECS.map((row) => (
                  <tr key={row.product} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="py-3.5 px-6 font-medium text-zinc-950 whitespace-nowrap">
                      {row.product}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-xs text-zinc-700 tabular-nums whitespace-nowrap">
                      {row.dimensions}
                    </td>
                    <td className="py-3.5 px-6 text-xs text-zinc-600 whitespace-nowrap">
                      {row.format}
                    </td>
                    <td className="py-3.5 px-6 text-xs text-zinc-600">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6 border-t border-zinc-200">
          <div>
            <p className="text-sm font-semibold text-zinc-950">{tipTitle}</p>
            <p className="text-sm text-zinc-600 mt-0.5 max-w-3xl leading-relaxed">{tipBody}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
