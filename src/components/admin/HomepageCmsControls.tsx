import { useState } from "react";
import {
  getHomepageDraft,
  getHomepageRevisions,
  publishHomepage,
  saveHomepageDraft,
  type HomepageDocument,
  type HomepageDraft,
  type HomepageRevision,
  type HomepageSection,
} from "../../services/homepageCmsService";

type HomepageValues = Record<string, unknown>;
type Props = { homepage: HomepageValues; setHomepage: (value: any) => void; setNotice: (message: string) => void };

const TOKEN_KEY = "happy-holidays-asia:cms-access-token:v1";

function section(
  id: string,
  type: string,
  visible: boolean,
  order: number,
  content: Record<string, unknown>,
  layout: Record<string, unknown>,
  style: Record<string, unknown>,
): HomepageSection {
  return { id, type, visible, order, content, layout, style, responsive: {} };
}

function mergeHomepageDocument(base: HomepageDocument, values: HomepageValues): HomepageDocument {
  const existing = Array.isArray(base.sections) ? base.sections : [];
  const hero = section("hero", "hero", true, 10, {
    title: String(values.heroTitle ?? ""),
    accent: String(values.heroAccent ?? ""),
    kicker: String(values.heroKicker ?? ""),
    season: String(values.heroSeason ?? ""),
    description: String(values.heroDescription ?? ""),
    cta: String(values.heroCta ?? ""),
    stampTop: String(values.heroStampTop ?? ""),
    stampNumber: String(values.heroStampNumber ?? ""),
    stampBottom: String(values.heroStampBottom ?? ""),
    imageUrl: String(values.heroImageUrl ?? ""),
  }, { width: "full", alignment: "left" }, {
    overlayColor: String(values.heroOverlayColor ?? "#142f4d"),
    accentColor: String(values.heroAccentColor ?? "#8fc5fb"),
    buttonColor: String(values.heroButtonColor ?? "#3b82c4"),
  });
  const ticker = section("destination-ticker", "destinationTicker", values.tickerEnabled !== false, 20, {
    title: String(values.tickerTitle ?? ""),
    subtitle: String(values.tickerSubtitle ?? ""),
    speed: Number(values.tickerSpeed ?? 90),
  }, { width: "full" }, {});
  const sections = existing.filter(item => item.id !== hero.id && item.id !== ticker.id);
  return {
    ...base,
    schemaVersion: 1,
    settings: {
      ...(base.settings ?? {}),
      localization: base.settings?.localization ?? {
        selectorEnabled: false,
        defaultLanguage: "en",
        languages: [{ code: "en", label: "English", enabled: true }],
      },
    },
    sections: [...sections, hero, ticker].sort((a, b) => a.order - b.order),
  };
}

export default function HomepageCmsControls({ homepage, setHomepage, setNotice }: Props) {
  const [token, setToken] = useState(() => {
    try { return window.sessionStorage.getItem(TOKEN_KEY) ?? ""; } catch { return ""; }
  });
  const [draft, setDraft] = useState<HomepageDraft | null>(null);
  const [revisions, setRevisions] = useState<HomepageRevision[]>([]);
  const [busy, setBusy] = useState(false);
  const [localizationEnabled, setLocalizationEnabled] = useState(false);
  const [arabicEnabled, setArabicEnabled] = useState(false);

  const rememberToken = (value: string) => {
    setToken(value);
    try {
      if (value.trim()) window.sessionStorage.setItem(TOKEN_KEY, value);
      else window.sessionStorage.removeItem(TOKEN_KEY);
    } catch { /* Token remains in component memory for this session. */ }
  };

  const load = async () => {
    setBusy(true);
    try {
      const [loaded, history] = await Promise.all([
        getHomepageDraft(token),
        getHomepageRevisions(token),
      ]);
      setDraft(loaded);
      setRevisions(history);
      const hero = loaded.document.sections.find(item => item.type === "hero" || item.id === "hero");
      const ticker = loaded.document.sections.find(item => item.type === "destinationTicker" || item.id === "destination-ticker");
      if (hero || ticker) {
        const text = (value: unknown, fallback: string) => typeof value === "string" ? value : fallback;
        setHomepage((current: HomepageValues) => ({
          ...current,
          ...(hero ? {
            heroTitle: text(hero.content.title, String(current.heroTitle ?? "")),
            heroAccent: text(hero.content.accent, String(current.heroAccent ?? "")),
            heroKicker: text(hero.content.kicker, String(current.heroKicker ?? "")),
            heroSeason: text(hero.content.season, String(current.heroSeason ?? "")),
            heroDescription: text(hero.content.description, String(current.heroDescription ?? "")),
            heroCta: text(hero.content.cta, String(current.heroCta ?? "")),
            heroStampTop: text(hero.content.stampTop, String(current.heroStampTop ?? "")),
            heroStampNumber: text(hero.content.stampNumber, String(current.heroStampNumber ?? "")),
            heroStampBottom: text(hero.content.stampBottom, String(current.heroStampBottom ?? "")),
            heroImageUrl: text(hero.content.imageUrl, String(current.heroImageUrl ?? "")),
            heroOverlayColor: text(hero.style.overlayColor, String(current.heroOverlayColor ?? "#142f4d")),
            heroAccentColor: text(hero.style.accentColor, String(current.heroAccentColor ?? "#8fc5fb")),
            heroButtonColor: text(hero.style.buttonColor, String(current.heroButtonColor ?? "#3b82c4")),
          } : {}),
          ...(ticker ? {
            tickerEnabled: ticker.visible,
            tickerTitle: text(ticker.content.title, String(current.tickerTitle ?? "")),
            tickerSubtitle: text(ticker.content.subtitle, String(current.tickerSubtitle ?? "")),
            tickerSpeed: typeof ticker.content.speed === "number" ? ticker.content.speed : Number(current.tickerSpeed ?? 90),
          } : {}),
        }));
      }
      const localization = loaded.document.settings?.localization;
      setLocalizationEnabled(Boolean(localization?.selectorEnabled));
      setArabicEnabled(Boolean(localization?.languages.some(language => language.code === "ar" && language.enabled)));
      setNotice(`Homepage CMS draft loaded (version ${loaded.version}).`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not load the CMS draft.");
    } finally { setBusy(false); }
  };

  const buildDocument = (): HomepageDocument => {
    const base = draft?.document ?? {
      schemaVersion: 1 as const,
      settings: { localization: { selectorEnabled: false, defaultLanguage: "en", languages: [{ code: "en", label: "English", enabled: true }] } },
      sections: [],
    };
    const merged = mergeHomepageDocument(base, homepage);
    return {
      ...merged,
      settings: {
        ...(merged.settings ?? {}),
        localization: {
          selectorEnabled: localizationEnabled,
          defaultLanguage: "en",
          languages: [
            { code: "en", label: "English", enabled: true },
            { code: "ar", label: "Arabic", enabled: arabicEnabled },
          ],
        },
      },
    };
  };

  const save = async () => {
    if (!draft) { setNotice("Load the CMS draft before saving."); return; }
    setBusy(true);
    try {
      const saved = await saveHomepageDraft(token, draft, buildDocument());
      setDraft(saved);
      setNotice(`Homepage draft saved to PostgreSQL (version ${saved.version}). It is not public until published.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save the CMS draft.");
    } finally { setBusy(false); }
  };

  const publish = async () => {
    if (!draft) { setNotice("Load and save the CMS draft before publishing."); return; }
    setBusy(true);
    try {
      const saved = await saveHomepageDraft(token, draft, buildDocument());
      setDraft(saved);
      const result = await publishHomepage(token, saved);
      setDraft(await getHomepageDraft(token));
      setRevisions(await getHomepageRevisions(token));
      setNotice(`Homepage CMS version ${result.version} published successfully.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not publish the homepage.");
    } finally { setBusy(false); }
  };

  return <section className="admin-panel">
    <div className="admin-panel-head"><div><h2>Database publishing</h2><p>Connect this builder to the PostgreSQL homepage CMS API. A trusted identity provider must issue the editor token.</p></div></div>
    <label>CMS editor access token<input type="password" autoComplete="off" value={token} onChange={event => rememberToken(event.target.value)} placeholder="Paste signed editor JWT" /></label>
    <div className="admin-publish-tools">
      <button type="button" className="admin-secondary" disabled={busy || !token.trim()} onClick={load}>{busy ? "Working…" : "Load database draft"}</button>
      <span>{draft ? `Loaded version ${draft.version}` : "No database draft loaded"}</span>
    </div>
    <div className="admin-checklist">
      <label><input type="checkbox" checked={localizationEnabled} onChange={event => setLocalizationEnabled(event.target.checked)} />Enable public language selector</label>
      <label><input type="checkbox" checked={arabicEnabled} onChange={event => setArabicEnabled(event.target.checked)} />Enable Arabic as an available language</label>
    </div>
    <p className="admin-hint">English remains the default. Enabling Arabic here saves the language configuration; translated homepage copy and the public header selector still require the next frontend integration step.</p>
    <div className="admin-drawer-actions">
      <button type="button" className="admin-secondary" disabled={busy || !draft} onClick={save}>Save database draft</button>
      <button type="button" className="admin-primary" disabled={busy || !draft} onClick={publish}>Publish homepage</button>
    </div>
    <div className="admin-revision-history"><h3>Published revisions</h3>{revisions.length ? revisions.map(item => <div key={item.id}><b>Version {item.version}</b><span>{new Date(item.publishedAt).toLocaleString()}</span><small>{item.publishedBy}</small></div>) : <small>Load the database draft to view published revisions.</small>}</div>
  </section>;
}
