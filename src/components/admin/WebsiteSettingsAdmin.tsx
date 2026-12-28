export type WebsiteSettings = {
  brand: string;
  email: string;
  whatsapp: string;
  defaultCurrency: string;
  defaultLanguage: string;
  timezone: string;
  seo: string;
};

type WebsiteSettingsAdminProps = {
  settings: WebsiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<WebsiteSettings>>;
  setNotice: (message: string) => void;
};

export default function WebsiteSettingsAdmin({ settings, setSettings, setNotice }: WebsiteSettingsAdminProps) {
  return (
    <>
      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">BRAND &amp; CONFIGURATION</span>
          <h1>Website settings</h1>
          <p>Manage business identity, contact channels, defaults and SEO. The public website is English-only.</p>
        </div>
        <button className="admin-primary" onClick={() => setNotice("Settings saved locally for preview only.")}>Save settings</button>
      </div>
      <section className="admin-panel admin-form-grid">
        {Object.entries(settings).map(([key, value]) => (
          <label key={key}>
            {key.replace(/([A-Z])/g, " $1")}
            <input
              value={value}
              disabled={key === "defaultLanguage"}
              onChange={event => setSettings(current => ({ ...current, [key]: event.target.value }))}
            />
          </label>
        ))}
        <p className="admin-hint">Settings are stored in this browser for the demo. Changes do not update a live website or backend service.</p>
      </section>
    </>
  );
}
