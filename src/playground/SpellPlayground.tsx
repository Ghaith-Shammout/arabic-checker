import { BookOpenCheck, Check, Clock3, LoaderCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { Misspelling, SpellEngine } from "../core/engine";
import { createWorkerEngine } from "../worker/client";

const DEFAULT_TEXT = "الكتاب على الطاولة في المدرصة.";

type EngineStatus = "loading" | "ready" | "error";
type RejectedWord = Misspelling & { suggestions: string[] };

function formatMilliseconds(value: number | null): string {
  if (value === null) return "—";
  return `${new Intl.NumberFormat("ar", { maximumFractionDigits: 0 }).format(value)} مللي ثانية`;
}

export function SpellPlayground() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [status, setStatus] = useState<EngineStatus>("loading");
  const [loadMs, setLoadMs] = useState<number | null>(null);
  const [checkMs, setCheckMs] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);
  const [results, setResults] = useState<RejectedWord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const engineRef = useRef<SpellEngine | null>(null);
  const runRef = useRef(0);

  useEffect(() => {
    let active = true;
    const engine = createWorkerEngine();
    engineRef.current = engine;
    setStatus("loading");
    setError(null);
    setLoadMs(null);

    void engine
      .init({ affUrl: "/dictionaries/ar.aff", dicUrl: "/dictionaries/ar.dic" })
      .then((duration) => {
        if (!active) return;
        setLoadMs(duration);
        setStatus("ready");
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof Error ? reason.message : String(reason));
        setStatus("error");
      });

    return () => {
      active = false;
      runRef.current += 1;
      if (engineRef.current === engine) engineRef.current = null;
      void engine.dispose();
    };
  }, [retryCount]);

  async function checkText() {
    const engine = engineRef.current;
    if (!engine || status !== "ready" || checking || !text.trim()) return;

    const run = ++runRef.current;
    setChecking(true);
    setHasChecked(true);
    setError(null);

    try {
      const startedAt = performance.now();
      const rejected = await engine.check(text);
      const duration = performance.now() - startedAt;
      const withSuggestions = await Promise.all(
        rejected.map(async (item) => ({ ...item, suggestions: await engine.suggest(item.word) })),
      );

      if (run !== runRef.current) return;
      setCheckMs(duration);
      setResults(withSuggestions);
    } catch (reason: unknown) {
      if (run !== runRef.current) return;
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      if (run === runRef.current) setChecking(false);
    }
  }

  function updateText(value: string) {
    runRef.current += 1;
    setText(value);
    setResults([]);
    setCheckMs(null);
    setHasChecked(false);
    setChecking(false);
    setError(null);
  }

  return (
    <main dir="rtl" className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 py-8 sm:px-8 sm:py-12">
        <header className="border-b border-border pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BookOpenCheck aria-hidden="true" className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-wide text-muted-foreground">
                  إثبات المحرك · المرحلة ١
                </p>
                <h1 className="mt-1 text-2xl font-bold sm:text-3xl">المدقق الإملائي العربي</h1>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
              <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
              فحص محلي، بلا إرسال للنص
            </span>
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            محرك <bdi dir="ltr">Hunspell</bdi> الحقيقي مع قاموس <bdi dir="ltr">Ayaspell</bdi>،
            يعمل داخل <bdi dir="ltr">Web Worker</bdi> ليبقى النص قابلاً للتحرير أثناء التحميل.
          </p>
        </header>

        <section aria-labelledby="text-heading" className="mt-8">
          <div className="mb-3 flex items-center justify-between gap-4">
            <label id="text-heading" htmlFor="arabic-text" className="font-semibold">
              النص المراد فحصه
            </label>
            <span className="text-xs text-muted-foreground">العربية الفصحى الحديثة</span>
          </div>
          <textarea
            id="arabic-text"
            dir="rtl"
            lang="ar"
            spellCheck={false}
            value={text}
            onChange={(event) => updateText(event.target.value)}
            className="min-h-52 w-full resize-y rounded-xl border border-input bg-card p-5 text-xl leading-10 text-card-foreground shadow-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20 disabled:opacity-60"
            placeholder="اكتب نصاً عربياً هنا…"
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void checkText()}
              disabled={status !== "ready" || checking || !text.trim()}
              className="inline-flex min-w-32 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {checking ? (
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <Check aria-hidden="true" className="size-4" />
              )}
              {checking ? "جارٍ الفحص…" : "افحص النص"}
            </button>
            {status === "loading" && (
              <span role="status" className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                جارٍ تحميل القاموس والمحرك…
              </span>
            )}
          </div>
        </section>

        <section aria-label="قياسات الأداء" className="mt-7 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock3 aria-hidden="true" className="size-4" />
              وقت تحميل المحرك والقاموس
            </div>
            <p className="mt-2 text-lg font-semibold tabular-nums">{formatMilliseconds(loadMs)}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock3 aria-hidden="true" className="size-4" />
              زمن الفحص
            </div>
            <p className="mt-2 text-lg font-semibold tabular-nums">{formatMilliseconds(checkMs)}</p>
          </div>
        </section>

        {error && (
          <div role="alert" className="mt-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
            <p className="text-sm font-semibold text-destructive">تعذّر تشغيل المحرك.</p>
            <p dir="ltr" className="mt-1 break-words text-left text-xs text-muted-foreground">
              {error}
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-3 inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium hover:bg-accent"
            >
              <RotateCcw aria-hidden="true" className="size-3.5" />
              إعادة المحاولة
            </button>
          </div>
        )}

        <section aria-labelledby="results-heading" className="mt-9 flex-1">
          <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
            <h2 id="results-heading" className="text-lg font-semibold">
              الكلمات المرفوضة
            </h2>
            {hasChecked && !checking && (
              <span className="text-sm text-muted-foreground">
                {new Intl.NumberFormat("ar").format(results.length)}
              </span>
            )}
          </div>

          {results.length > 0 ? (
            <ol className="mt-4 space-y-3">
              {results.map((item) => (
                <li
                  key={`${item.start}-${item.end}-${item.word}`}
                  className="rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <bdi dir="auto" className="text-xl font-bold text-destructive">
                      {item.word}
                    </bdi>
                    <span className="text-xs text-muted-foreground">
                      الموضع {new Intl.NumberFormat("ar").format(item.start)}–{new Intl.NumberFormat("ar").format(item.end)}
                    </span>
                  </div>
                  <div className="mt-4 border-t border-border pt-4">
                    <p className="mb-2 text-xs font-medium text-muted-foreground">اقتراحات القاموس</p>
                    {item.suggestions.length > 0 ? (
                      <ul className="flex flex-wrap gap-2" aria-label={`اقتراحات ${item.word}`}>
                        {item.suggestions.map((suggestion) => (
                          <li
                            key={suggestion}
                            className="rounded-md bg-secondary px-3 py-1.5 text-sm text-secondary-foreground"
                          >
                            <bdi dir="auto">{suggestion}</bdi>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">لا توجد اقتراحات من القاموس.</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="rounded-b-xl border border-t-0 border-border bg-card/50 px-5 py-10 text-center">
              <p className="text-sm text-muted-foreground">
                {checking
                  ? "يفحص Hunspell النص الآن…"
                  : hasChecked && status === "ready"
                    ? "لم يرفض القاموس أي كلمة في هذا النص."
                    : "اضغط «افحص النص» لعرض الكلمات المرفوضة واقتراحاتها."}
              </p>
            </div>
          )}
        </section>

        <footer className="mt-10 border-t border-border pt-5 text-center text-xs leading-6 text-muted-foreground">
          قاموس Ayaspell غير معدّل · لا قواعد تصحيح مصطنعة · لا اتصال بالنص بأي خادم
        </footer>
      </div>
    </main>
  );
}
