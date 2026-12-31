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

function section(id: string, type: string, visible: boolean, order: number, content: Record<string, unknown>, layout: Record<string, unknown>, style: Record<string, unknown>): HomepageSection {
  return { id, type, visible, order, content, layout, style, responsive: {} };
}

function mergeHomepageDocument(base: HomepageDocument, values: HomepageValues, managedSections: HomepageSection[]): HomepageDocument {
  const hero = section("hero", "hero", managedSections.find(item => item.id === "hero")?.visible ?? true, managedSections.find(item => item.id === "hero")?.order ?? 10, {
    title: String(values.heroTitle ?? ""), accent: String(values.heroAccent ?? ""), kicker: String(values.heroKicker ?? ""),
    season: String(values.heroSeason ?? ""), description: String(values.heroDescription ?? ""), cta: String(values.heroCta ?? ""),
    stampTop: String(values.heroStampTop ?? ""), stampNumber: String(values.heroStampNumber ?? ""), stampBottom: String(values.heroStampBottom ?? ""),
    imageUrl: String(values.heroImageUrl ?? ""),
  }, { width: "full", alignment: "left" }, {
    overlayColor: String(values.heroOverlayColor ?? "#142f4d"), accentColor: String(values.heroAccentColor ?? "#8fc5fb"),
    buttonColor: String(values.heroButtonColor ?? "#3b82c4"),
  });
  const ticker = section("destination-ticker", "destinationTicker", values.tickerEnabled !== false, managedSections.find(item => item.id === "destination-ticker")?.order ?? 20, {
    title: String(values.tickerTitle ?? ""), subtitle: String(values.tickerSubtitle ?? ""), speed: Number(values.tickerSpeed ?? 90),
  }, { width: "full" }, {});
  const sections = managedSections.filter(item => item.id !== "hero" && item.id !== "destination-ticker");
  return {
    ...base,
    schemaVersion: 1,
    settings: { ...(base.settings ?? {}), localization: base.settings?.localization ?? {
      selectorEnabled: false, defaultLanguage: "en", languages: [{ code: "en", label: "English", enabled: true }],
    } },
    sections: [...sections, hero, ticker].sort((a, b) => a.order - b.order),
  };
}

export default function HomepageCmsControls({ homepage, setHomepage, setNotice }: Props) {
  const [token, setToken] = useState(() => { try { return window.sessionStorage.getItem(TOKEN_KEY) ?? ""; } catch { return ""; } });
  const [draft, setDraft] = useState<HomepageDraft | null>(null);
  const [cmsSections, setCmsSections] = useState<HomepageSection[]>([]);
  const [sectionJson, setSectionJson] = useState<Record<string, string>>({});
  const [sectionErrors, setSectionErrors] = useState<Record<string, string>>({});
  const [revisions, setRevisions] = useState<HomepageRevision[]>([]);
  const [busy, setBusy] = useState(false);
  const [localizationEnabled, setLocalizationEnabled] = useState(false);
  const [arabicEnabled, setArabicEnabled] = useState(false);

  const rememberToken = (value: string) => {
    setToken(value);
    try { if (value.trim()) window.sessionStorage.setItem(TOKEN_KEY, value); else window.sessionStorage.removeItem(TOKEN_KEY); } catch { /* Session-only fallback. */ }
  };

  const load = async () => {
    setBusy(true);
    try {
      const [loaded, history] = await Promise.all([getHomepageDraft(token), getHomepageRevisions(token)]);
      setDraft(loaded);
      setCmsSections(loaded.document.sections);
      setSectionJson(Object.fromEntries(loaded.document.sections.map(item => [item.id, JSON.stringify(item, null, 2)])));
      setSectionErrors({});
      setRevisions(history);
      const hero = loaded.document.sections.find(item => item.type === "hero" || item.id === "hero");
      const ticker = loaded.document.sections.find(item => item.type === "destinationTicker" || item.id === "destination-ticker");
      const text = (value: unknown, fallback: string) => typeof value === "string" ? value : fallback;
      if (hero || ticker) setHomepage((current: HomepageValues) => ({
        ...current,
        ...(hero ? {
          heroTitle: text(hero.content.title, String(current.heroTitle ?? "")), heroAccent: text(hero.content.accent, String(current.heroAccent ?? "")),
          heroKicker: text(hero.content.kicker, String(current.heroKicker ?? "")), heroSeason: text(hero.content.season, String(current.heroSeason ?? "")),
          heroDescription: text(hero.content.description, String(current.heroDescription ?? "")), heroCta: text(hero.content.cta, String(current.heroCta ?? "")),
          heroStampTop: text(hero.content.stampTop, String(current.heroStampTop ?? "")), heroStampNumber: text(hero.content.stampNumber, String(current.heroStampNumber ?? "")),
          heroStampBottom: text(hero.content.stampBottom, String(current.heroStampBottom ?? "")), heroImageUrl: text(hero.content.imageUrl, String(current.heroImageUrl ?? "")),
          heroOverlayColor: text(hero.style.overlayColor, String(current.heroOverlayColor ?? "#142f4d")),
          heroAccentColor: text(hero.style.accentColor, String(current.heroAccentColor ?? "#8fc5fb")),
          heroButtonColor: text(hero.style.buttonColor, String(current.heroButtonColor ?? "#3b82c4")),
        } : {}),
        ...(ticker ? { tickerEnabled: ticker.visible, tickerTitle: text(ticker.content.title, String(current.tickerTitle ?? "")),
          tickerSubtitle: text(ticker.content.subtitle, String(current.tickerSubtitle ?? "")),
          tickerSpeed: typeof ticker.content.speed === "number" ? ticker.content.speed : Number(current.tickerSpeed ?? 90) } : {}),
      }));
      const localization = loaded.document.settings?.localization;
      setLocalizationEnabled(Boolean(localization?.selectorEnabled));
      setArabicEnabled(Boolean(localization?.languages.some(language => language.code === "ar" && language.enabled)));
      setNotice(`Homepage CMS draft loaded (version ${loaded.version}).`);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not load the CMS draft."); }
    finally { setBusy(false); }
  };

  const addSection = () => {
    const id = `section-${Date.now()}`;
    const item = section(id, "richContent", true, (cmsSections.length + 1) * 10, { heading: "New homepage section", body: "" }, { width: "contained", alignment: "left" }, {});
    setCmsSections(current => [...current, item]);
    setSectionJson(current => ({ ...current, [id]: JSON.stringify(item, null, 2) }));
  };

  const updateSectionJson = (id: string, value: string) => {
    setSectionJson(current => ({ ...current, [id]: value }));
    try {
      const parsed = JSON.parse(value) as HomepageSection;
      if (!parsed || typeof parsed !== "object" || parsed.id !== id || typeof parsed.type !== "string" ||
          typeof parsed.visible !== "boolean" || !Number.isInteger(parsed.order) ||
          !parsed.content || typeof parsed.content !== "object" || !parsed.layout || typeof parsed.layout !== "object" ||
          !parsed.style || typeof parsed.style !== "object" || !parsed.responsive || typeof parsed.responsive !== "object") {
        throw new Error("Section requires matching id, type, visible, integer order, content, layout, style and responsive objects.");
      }
      setCmsSections(current => current.map(item => item.id === id ? parsed : item));
      setSectionErrors(current => { const next = { ...current }; delete next[id]; return next; });
    } catch (error) {
      setSectionErrors(current => ({ ...current, [id]: error instanceof Error ? error.message : "Invalid section JSON." }));
    }
  };

  const updateSectionField = (id: string, area: "content" | "style" | "layout", field: string, value: string | number) => {
    setCmsSections(current => current.map(item => item.id === id
      ? { ...item, [area]: { ...item[area], [field]: value } }
      : item));
    setSectionJson(current => {
      const existing = cmsSections.find(item => item.id === id);
      if (!existing) return current;
      const updated = { ...existing, [area]: { ...existing[area], [field]: value } };
      return { ...current, [id]: JSON.stringify(updated, null, 2) };
    });
    setSectionErrors(current => { const next = { ...current }; delete next[id]; return next; });
  };

  const updatePathwayItem = (id: string, index: number, field: string, value: string | number) => {
    const existing = cmsSections.find(item => item.id === id);
    if (!existing) return;
    const items = Array.isArray(existing.content.items)
      ? existing.content.items.filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object" && !Array.isArray(entry))
      : [];
    const nextItems = items.map((entry, itemIndex) => itemIndex === index ? { ...entry, [field]: value } : entry);
    const updated = { ...existing, content: { ...existing.content, items: nextItems } };
    setCmsSections(current => current.map(item => item.id === id ? updated : item));
    setSectionJson(current => ({ ...current, [id]: JSON.stringify(updated, null, 2) }));
    setSectionErrors(current => { const next = { ...current }; delete next[id]; return next; });
  };

  const addPathwayItem = (id: string) => {
    const existing = cmsSections.find(item => item.id === id);
    if (!existing) return;
    const items = Array.isArray(existing.content.items)
      ? existing.content.items.filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object" && !Array.isArray(entry))
      : [];
    const nextItem = existing.type === "destinationExplorer"
      ? { id: "destination-" + (items.length + 1), name: "New destination", country: "", count: 0, imageUrl: "", note: "" }
      : existing.type === "categoryGrid"
        ? { id: "category-" + (items.length + 1), name: "New category", description: "", imageUrl: "", imageAlt: "" }
        : existing.type === "featuredTours"
          ? { id: "tour-" + (items.length + 1), slug: "new-journey-" + (items.length + 1), title: "New journey", location: "", country: "", category: "Holiday packages", duration: "", price: 0, rating: 0, reviewCount: 0, imageUrl: "", imageAlt: "", summary: "", highlights: [], itinerary: [], includes: [] }
          : { id: "pathway-" + (items.length + 1), number: String(items.length + 1).padStart(2, "0"), eyebrow: "DISCOVER", title: "New pathway", description: "", imageUrl: "", imageAlt: "", ctaLabel: "Explore", ctaView: "tours" };
    const updated = { ...existing, content: { ...existing.content, items: [...items, nextItem] } };
    setCmsSections(current => current.map(item => item.id === id ? updated : item));
    setSectionJson(current => ({ ...current, [id]: JSON.stringify(updated, null, 2) }));
  };

  const removePathwayItem = (id: string, index: number) => {
    const existing = cmsSections.find(item => item.id === id);
    if (!existing) return;
    const items = Array.isArray(existing.content.items)
      ? existing.content.items.filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object" && !Array.isArray(entry))
      : [];
    const updated = { ...existing, content: { ...existing.content, items: items.filter((_, itemIndex) => itemIndex !== index) } };
    setCmsSections(current => current.map(item => item.id === id ? updated : item));
    setSectionJson(current => ({ ...current, [id]: JSON.stringify(updated, null, 2) }));
  };

  const removeSection = (id: string) => {
    setCmsSections(current => current.filter(item => item.id !== id));
    setSectionJson(current => { const next = { ...current }; delete next[id]; return next; });
    setSectionErrors(current => { const next = { ...current }; delete next[id]; return next; });
  };

  const buildDocument = (): HomepageDocument => {
    if (Object.keys(sectionErrors).length) throw new Error("Fix invalid section JSON before saving or publishing.");
    const base = draft?.document ?? { schemaVersion: 1 as const, settings: {}, sections: [] };
    const merged = mergeHomepageDocument(base, homepage, cmsSections);
    return { ...merged, settings: { ...(merged.settings ?? {}), localization: {
      selectorEnabled: localizationEnabled, defaultLanguage: "en",
      languages: [{ code: "en", label: "English", enabled: true }, { code: "ar", label: "Arabic", enabled: arabicEnabled }],
    } } };
  };

  const save = async () => {
    if (!draft) { setNotice("Load the CMS draft before saving."); return; }
    setBusy(true);
    try { const saved = await saveHomepageDraft(token, draft, buildDocument()); setDraft(saved); setCmsSections(saved.document.sections);
      setSectionJson(Object.fromEntries(saved.document.sections.map(item => [item.id, JSON.stringify(item, null, 2)])));
      setNotice(`Homepage draft saved to PostgreSQL (version ${saved.version}). It is not public until published.`); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Could not save the CMS draft."); }
    finally { setBusy(false); }
  };

  const publish = async () => {
    if (!draft) { setNotice("Load and save the CMS draft before publishing."); return; }
    setBusy(true);
    try {
      const saved = await saveHomepageDraft(token, draft, buildDocument());
      const result = await publishHomepage(token, saved);
      const refreshed = await getHomepageDraft(token);
      setDraft(refreshed); setCmsSections(refreshed.document.sections);
      setSectionJson(Object.fromEntries(refreshed.document.sections.map(item => [item.id, JSON.stringify(item, null, 2)])));
      setRevisions(await getHomepageRevisions(token));
      setNotice(`Homepage CMS version ${result.version} published successfully.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not publish the homepage."); }
    finally { setBusy(false); }
  };

  return <section className="admin-panel">
    <div className="admin-panel-head"><div><h2>Database publishing</h2><p>Manage homepage sections in the PostgreSQL CMS. A trusted identity provider must issue the editor token.</p></div></div>
    <label>CMS editor access token<input type="password" autoComplete="off" value={token} onChange={event => rememberToken(event.target.value)} placeholder="Paste signed editor JWT" /></label>
    <div className="admin-publish-tools"><button type="button" className="admin-secondary" disabled={busy || !token.trim()} onClick={load}>{busy ? "Working…" : "Load database draft"}</button><span>{draft ? `Loaded version ${draft.version}` : "No database draft loaded"}</span></div>
    {draft && <div className="admin-cms-sections">
      <div className="admin-panel-head"><div><h3>Persistent homepage sections</h3><p>Edit each section's content, order, visibility, layout, style and responsive configuration as structured JSON.</p></div><button type="button" className="admin-secondary" onClick={addSection}>Add section</button></div>
      {[...cmsSections].sort((a, b) => a.order - b.order).map(item => <article className="admin-builder-row admin-cms-section-editor" key={item.id}>
        <div className="admin-cms-section-heading"><b>{item.id}</b><small>{item.type} · order {item.order} · {item.visible ? "Visible" : "Hidden"}</small><button type="button" className="admin-secondary" onClick={() => removeSection(item.id)} disabled={item.id === "hero" || item.id === "destination-ticker"}>Remove</button></div>
        <label className="admin-check-label"><input type="checkbox" checked={item.visible} onChange={event => {
          const updated = { ...item, visible: event.target.checked };
          setCmsSections(current => current.map(value => value.id === item.id ? updated : value));
          setSectionJson(current => ({ ...current, [item.id]: JSON.stringify(updated, null, 2) }));
        }} />Visible on public homepage</label>
        <div className="admin-form-grid admin-cms-quick-fields">
          <label>Section type<select aria-label={item.id + " type"} value={item.type} onChange={event => {
            const updated = { ...item, type: event.target.value };
            setCmsSections(current => current.map(value => value.id === item.id ? updated : value));
            setSectionJson(current => ({ ...current, [item.id]: JSON.stringify(updated, null, 2) }));
            setSectionErrors(current => { const next = { ...current }; delete next[item.id]; return next; });
          }}><option value="richContent">Rich content</option><option value="journeyPathways">Journey pathways</option><option value="destinationExplorer">Destination explorer</option><option value="categoryGrid">Category grid</option><option value="featuredTours">Featured tours carousel</option><option value="promotion">Promotion feature</option><option value="promiseList">Travel promises</option><option value="partnerBanner">Partner / referral banner</option><option value="newsletter">Newsletter signup</option></select></label>
          <label>Section order<input aria-label={item.id + " order"} type="number" value={item.order} onChange={event => {
            const order = Number(event.target.value);
            const updated = { ...item, order };
            setCmsSections(current => current.map(value => value.id === item.id ? updated : value));
            setSectionJson(current => ({ ...current, [item.id]: JSON.stringify(updated, null, 2) }));
          }} /></label>
          <label>Eyebrow<input value={String(item.content.eyebrow ?? "")} onChange={event => updateSectionField(item.id, "content", "eyebrow", event.target.value)} /></label>
          <label>Section heading<input value={String(item.content.heading ?? item.content.title ?? "")} onChange={event => updateSectionField(item.id, "content", "heading", event.target.value)} /></label>
          <label>Image URL<input type="url" value={String(item.content.imageUrl ?? "")} placeholder="https://…" onChange={event => updateSectionField(item.id, "content", "imageUrl", event.target.value)} /></label>
          <label className="admin-field-wide">Section description<textarea rows={3} value={String(item.content.body ?? item.content.description ?? "")} onChange={event => updateSectionField(item.id, "content", "body", event.target.value)} /></label>
          <label>Button label<input value={String(item.content.ctaLabel ?? "")} onChange={event => updateSectionField(item.id, "content", "ctaLabel", event.target.value)} /></label>
          <label>Button destination<input value={String(item.content.ctaView ?? "tours")} onChange={event => updateSectionField(item.id, "content", "ctaView", event.target.value)} /></label>
          <label>Background colour<input type="color" value={String(item.style.backgroundColor ?? "#ffffff").startsWith("#") ? String(item.style.backgroundColor ?? "#ffffff") : "#ffffff"} onChange={event => updateSectionField(item.id, "style", "backgroundColor", event.target.value)} /></label>
          <label>Text colour<input type="color" value={String(item.style.textColor ?? "#1f2937").startsWith("#") ? String(item.style.textColor ?? "#1f2937") : "#1f2937"} onChange={event => updateSectionField(item.id, "style", "textColor", event.target.value)} /></label>
        </div>
        {item.type === "newsletter" && <div className="admin-form-grid admin-cms-quick-fields">\n          <label>Email input label<input aria-label={item.id + " email label"} value={String(item.content.inputLabel ?? "Your email address")} onChange={event => updateSectionField(item.id, "content", "inputLabel", event.target.value)} /></label>\n          <label>Email placeholder<input aria-label={item.id + " email placeholder"} value={String(item.content.inputPlaceholder ?? "Your email address")} onChange={event => updateSectionField(item.id, "content", "inputPlaceholder", event.target.value)} /></label>\n          <label className="admin-field-wide">Subscription note<textarea aria-label={item.id + " newsletter note"} rows={2} value={String(item.content.note ?? "")} onChange={event => updateSectionField(item.id, "content", "note", event.target.value)} /></label>\n          <label className="admin-field-wide">Submission feedback<textarea aria-label={item.id + " newsletter success message"} rows={2} value={String(item.content.successMessage ?? "")} onChange={event => updateSectionField(item.id, "content", "successMessage", event.target.value)} /></label>\n        </div>}\n        {item.type === "partnerBanner" && <div className="admin-cms-pathway-items">\n          <div className="admin-panel-head"><div><h4>Partner benefits</h4><p>Manage the short benefit points shown beside the referral invitation.</p></div><button type="button" className="admin-secondary" onClick={() => addPathwayItem(item.id)}>Add benefit</button></div>\n          {(Array.isArray(item.content.items) ? item.content.items.filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object" && !Array.isArray(entry)) : []).map((benefit, index) => <div className="admin-builder-row" key={String(benefit.id ?? index)}>\n            <label>Benefit {index + 1}<input aria-label={item.id + " benefit " + (index + 1)} value={String(benefit.label ?? benefit.title ?? "")} onChange={event => updatePathwayItem(item.id, index, "label", event.target.value)} /></label>\n            <button type="button" className="admin-secondary" onClick={() => removePathwayItem(item.id, index)}>Remove benefit</button>\n          </div>)}\n        </div>}\n        {item.type === "promiseList" && <div className="admin-cms-pathway-items">\n          <div className="admin-panel-head"><div><h4>Travel promises</h4><p>Manage the promise title, supporting copy and icon for each item.</p></div><button type="button" className="admin-secondary" onClick={() => addPathwayItem(item.id)}>Add promise</button></div>\n          {(Array.isArray(item.content.items) ? item.content.items.filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object" && !Array.isArray(entry)) : []).map((promise, index) => <div className="admin-builder-row" key={String(promise.id ?? index)}>\n            <b>Promise {index + 1}</b><div className="admin-form-grid admin-cms-quick-fields">\n              <label>Promise title<input aria-label={item.id + " promise " + (index + 1) + " title"} value={String(promise.title ?? "")} onChange={event => updatePathwayItem(item.id, index, "title", event.target.value)} /></label>\n              <label>Icon<select aria-label={item.id + " promise " + (index + 1) + " icon"} value={String(promise.icon ?? "sparkle")} onChange={event => updatePathwayItem(item.id, index, "icon", event.target.value)}><option value="heart">Heart</option><option value="shield">Shield</option><option value="sparkle">Sparkle</option><option value="globe">Globe</option><option value="people">People</option></select></label>\n              <label className="admin-field-wide">Promise description<textarea rows={2} aria-label={item.id + " promise " + (index + 1) + " description"} value={String(promise.description ?? "")} onChange={event => updatePathwayItem(item.id, index, "description", event.target.value)} /></label>\n            </div><button type="button" className="admin-secondary" onClick={() => removePathwayItem(item.id, index)}>Remove promise</button>\n          </div>)}\n        </div>}\n        {item.type === "categoryGrid" && <div className="admin-cms-pathway-items">
          <div className="admin-panel-head"><div><h4>Homepage categories</h4><p>Manage category titles, descriptions and photography.</p></div><button type="button" className="admin-secondary" onClick={() => addPathwayItem(item.id)}>Add category</button></div>
          {(Array.isArray(item.content.items) ? item.content.items.filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object" && !Array.isArray(entry)) : []).map((category, index) => <div className="admin-builder-row" key={String(category.id ?? index)}>
            <b>Category {index + 1}</b>
            <div className="admin-form-grid admin-cms-quick-fields">
              <label>Category name<input aria-label={item.id + " category " + (index + 1) + " name"} value={String(category.name ?? category.title ?? "")} onChange={event => updatePathwayItem(item.id, index, "name", event.target.value)} /></label>
              <label>Category image URL<input aria-label={item.id + " category " + (index + 1) + " image"} type="url" value={String(category.imageUrl ?? "")} onChange={event => updatePathwayItem(item.id, index, "imageUrl", event.target.value)} /></label>
              <label className="admin-field-wide">Category description<textarea rows={2} aria-label={item.id + " category " + (index + 1) + " description"} value={String(category.description ?? "")} onChange={event => updatePathwayItem(item.id, index, "description", event.target.value)} /></label>
              <label>Image alternative text<input aria-label={item.id + " category " + (index + 1) + " image alt"} value={String(category.imageAlt ?? "")} onChange={event => updatePathwayItem(item.id, index, "imageAlt", event.target.value)} /></label>
            </div>
            <button type="button" className="admin-secondary" onClick={() => removePathwayItem(item.id, index)}>Remove category</button>
          </div>)}
        </div>}
        {item.type === "destinationExplorer" && <div className="admin-cms-pathway-items">
          <div className="admin-panel-head"><div><h4>Mapped destinations</h4><p>Manage destination names, countries, journey counts, images and map-card descriptions. Supported map locations use the existing coordinate catalogue.</p></div><button type="button" className="admin-secondary" onClick={() => addPathwayItem(item.id)}>Add destination</button></div>
          {(Array.isArray(item.content.items) ? item.content.items.filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object" && !Array.isArray(entry)) : []).map((destination, index) => <div className="admin-builder-row" key={String(destination.id ?? index)}>
            <b>Destination {index + 1}</b>
            <div className="admin-form-grid admin-cms-quick-fields">
              <label>Destination name<input aria-label={item.id + " destination " + (index + 1) + " name"} value={String(destination.name ?? destination.title ?? "")} onChange={event => updatePathwayItem(item.id, index, "name", event.target.value)} /></label>
              <label>Country<input aria-label={item.id + " destination " + (index + 1) + " country"} value={String(destination.country ?? "")} onChange={event => updatePathwayItem(item.id, index, "country", event.target.value)} /></label>
              <label>Curated journeys<input aria-label={item.id + " destination " + (index + 1) + " count"} type="number" min="0" value={Number(destination.count ?? 0)} onChange={event => updatePathwayItem(item.id, index, "count", event.target.value)} /></label>
              <label>Destination image URL<input aria-label={item.id + " destination " + (index + 1) + " image"} type="url" value={String(destination.imageUrl ?? "")} onChange={event => updatePathwayItem(item.id, index, "imageUrl", event.target.value)} /></label>
              <label className="admin-field-wide">Map-card description<textarea rows={2} aria-label={item.id + " destination " + (index + 1) + " note"} value={String(destination.note ?? "")} onChange={event => updatePathwayItem(item.id, index, "note", event.target.value)} /></label>
            </div>
            <button type="button" className="admin-secondary" onClick={() => removePathwayItem(item.id, index)}>Remove destination</button>
          </div>)}
        </div>}
        {item.type === "promotion" && <div className="admin-cms-pathway-items">
          <div className="admin-panel-head"><div><h4>Promotion presentation</h4><p>Control the offer copy, image, pricing, countdown and call to action.</p></div></div>
          <div className="admin-form-grid admin-cms-quick-fields">
            {(["offerLabel", "price", "oldPrice", "currency", "priceNote", "offerEndsAt", "countdownLabel"] as const).map(field => <label key={field}>{field === "offerEndsAt" ? "Offer expiry (ISO date/time)" : field}<input aria-label={item.id + " promotion " + field} value={String(item.content[field] ?? "")} onChange={event => updateSectionField(item.id, "content", field, ["price", "oldPrice"].includes(field) ? Number(event.target.value) : event.target.value)} /></label>)}
          </div>
        </div>}
        {item.type === "featuredTours" && <div className="admin-cms-pathway-items">
          <div className="admin-panel-head"><div><h4>Featured tour cards</h4><p>Manage the journey details, pricing and photography shown in the carousel.</p></div><button type="button" className="admin-secondary" onClick={() => addPathwayItem(item.id)}>Add featured tour</button></div>
          {(Array.isArray(item.content.items) ? item.content.items.filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object" && !Array.isArray(entry)) : []).map((tour, index) => <div className="admin-builder-row" key={String(tour.id ?? index)}>
            <b>Featured tour {index + 1}</b>
            <div className="admin-form-grid admin-cms-quick-fields">
              {(["title", "slug", "location", "country", "category", "duration", "price", "rating", "reviewCount", "imageUrl", "imageAlt", "summary"] as const).map(field => <label key={field}>{field === "imageUrl" ? "Image URL" : field === "imageAlt" ? "Image alt text" : field}<input aria-label={item.id + " tour " + (index + 1) + " " + field} value={String(tour[field] ?? "")} onChange={event => updatePathwayItem(item.id, index, field, ["price", "rating", "reviewCount"].includes(field) ? Number(event.target.value) : event.target.value)} /></label>)}
            </div>
            <button type="button" className="admin-secondary" onClick={() => removePathwayItem(item.id, index)}>Remove tour</button>
          </div>)}
        </div>}
        {item.type === "journeyPathways" && <div className="admin-cms-pathway-items">
          <div className="admin-panel-head"><div><h4>Pathway cards</h4><p>Manage each card's title, copy, image and destination.</p></div><button type="button" className="admin-secondary" onClick={() => addPathwayItem(item.id)}>Add pathway card</button></div>
          {(Array.isArray(item.content.items) ? item.content.items.filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object" && !Array.isArray(entry)) : []).map((card, index) => <div className="admin-builder-row" key={String(card.id ?? index)}>
            <b>Card {index + 1}</b>
            <div className="admin-form-grid admin-cms-quick-fields">
              <label>Card title<input aria-label={item.id + " card " + (index + 1) + " title"} value={String(card.title ?? "")} onChange={event => updatePathwayItem(item.id, index, "title", event.target.value)} /></label>
              <label>Card eyebrow<input aria-label={item.id + " card " + (index + 1) + " eyebrow"} value={String(card.eyebrow ?? "")} onChange={event => updatePathwayItem(item.id, index, "eyebrow", event.target.value)} /></label>
              <label className="admin-field-wide">Card description<textarea rows={2} aria-label={item.id + " card " + (index + 1) + " description"} value={String(card.description ?? "")} onChange={event => updatePathwayItem(item.id, index, "description", event.target.value)} /></label>
              <label>Card image URL<input type="url" aria-label={item.id + " card " + (index + 1) + " image"} value={String(card.imageUrl ?? "")} onChange={event => updatePathwayItem(item.id, index, "imageUrl", event.target.value)} /></label>
              <label>Card button label<input aria-label={item.id + " card " + (index + 1) + " button"} value={String(card.ctaLabel ?? "")} onChange={event => updatePathwayItem(item.id, index, "ctaLabel", event.target.value)} /></label>
              <label>Card destination<input aria-label={item.id + " card " + (index + 1) + " destination"} value={String(card.ctaView ?? "tours")} onChange={event => updatePathwayItem(item.id, index, "ctaView", event.target.value)} /></label>
            </div>
            <button type="button" className="admin-secondary" onClick={() => removePathwayItem(item.id, index)}>Remove card</button>
          </div>)}
        </div>}
        <label>Advanced section configuration (JSON)<textarea rows={10} spellCheck={false} value={sectionJson[item.id] ?? JSON.stringify(item, null, 2)} onChange={event => updateSectionJson(item.id, event.target.value)} /></label>
        {sectionErrors[item.id] && <p role="alert" className="admin-hint">{sectionErrors[item.id]}</p>}
      </article>)}
    </div>}
    <div className="admin-checklist">
      <label><input type="checkbox" checked={localizationEnabled} onChange={event => setLocalizationEnabled(event.target.checked)} />Enable public language selector</label>
      <label><input type="checkbox" checked={arabicEnabled} onChange={event => setArabicEnabled(event.target.checked)} />Enable Arabic as an available language</label>
    </div>
    <p className="admin-hint">English remains the default. Arabic configuration can be saved, but translated copy and the public header selector still need integration.</p>
    <div className="admin-drawer-actions"><button type="button" className="admin-secondary" disabled={busy || !draft} onClick={save}>Save database draft</button><button type="button" className="admin-primary" disabled={busy || !draft} onClick={publish}>Publish homepage</button></div>
    <div className="admin-revision-history"><h3>Published revisions</h3>{revisions.length ? revisions.map(item => <div key={item.id}><b>Version {item.version}</b><span>{new Date(item.publishedAt).toLocaleString()}</span><small>{item.publishedBy}</small></div>) : <small>Load the database draft to view published revisions.</small>}</div>
  </section>;
}
