import { createFileRoute } from "@tanstack/react-router";

import { SpellPlayground } from "../playground/SpellPlayground";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "المدقق الإملائي العربي — إثبات المحرك" },
      {
        name: "description",
        content: "جرّب محرك Hunspell الحقيقي مع قاموس Ayaspell العربي، محلياً داخل المتصفح.",
      },
      { property: "og:title", content: "المدقق الإملائي العربي — إثبات المحرك" },
      {
        property: "og:description",
        content: "فحص إملائي عربي محلي مع اقتراحات حقيقية وقياسات الأداء.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return <SpellPlayground />;
}
