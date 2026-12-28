import { CloudArrowUp, ImageSquare } from "@phosphor-icons/react";

export type AdminMediaItem = {
  name: string;
  url: string;
  size: string;
  kind: "image" | "video";
  altText: string;
  caption: string;
  credit: string;
  focalPoint: "center" | "top" | "bottom";
  role: "hero" | "category" | "destination" | "tour";
};

type Props = {
  media: AdminMediaItem[];
  setMedia: React.Dispatch<React.SetStateAction<AdminMediaItem[]>>;
  onFiles: (event: React.ChangeEvent<HTMLInputElement>) => void;
  existingRecords: React.ReactNode;
};

export default function MediaLibraryAdmin({ media, setMedia, onFiles, existingRecords }: Props) {
  return (
    <>
      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">ASSET MANAGEMENT</span>
          <h1>Media library</h1>
          <p>Upload, inspect and organise image assets for travel content.</p>
        </div>
        <label className="admin-primary upload-cta">
          <CloudArrowUp /> Add media
          <input type="file" accept="image/*,video/mp4,video/webm" multiple onChange={onFiles} />
        </label>
      </div>
      <div className="admin-media-grid">
        {media.map((item, index) => (
          <article className="admin-media-item" key={item.name + index}>
            <div className="admin-media-preview">
              {item.kind === "video" ? (
                <video src={item.url} controls muted playsInline preload="metadata" />
              ) : (
                <img src={item.url} alt={item.altText} style={{ objectPosition: item.focalPoint }} />
              )}
            </div>
            <div className="admin-media-fields">
              <b>{item.name}</b>
              <small>{item.kind.toUpperCase()} · {item.size} · Local preview</small>
              {item.caption && <p className="admin-media-caption">{item.caption}</p>}
              {item.credit && <small>Credit: {item.credit}</small>}
              <label>Accessibility description
                <input value={item.altText} onChange={event => setMedia(current => current.map((entry, itemIndex) => itemIndex === index ? { ...entry, altText: event.target.value } : entry))} />
              </label>
              <label>Content placement
                <select value={item.role} onChange={event => setMedia(current => current.map((entry, itemIndex) => itemIndex === index ? { ...entry, role: event.target.value as AdminMediaItem["role"] } : entry))}>
                  {["hero", "category", "destination", "tour"].map(value => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
              <label>Caption
                <input value={item.caption} onChange={event => setMedia(current => current.map((entry, itemIndex) => itemIndex === index ? { ...entry, caption: event.target.value } : entry))} placeholder="Optional editorial caption" />
              </label>
              <label>Photographer / source credit
                <input value={item.credit} onChange={event => setMedia(current => current.map((entry, itemIndex) => itemIndex === index ? { ...entry, credit: event.target.value } : entry))} placeholder="Credit or licence reference" />
              </label>
              <label>Image focal point
                <select value={item.focalPoint} onChange={event => setMedia(current => current.map((entry, itemIndex) => itemIndex === index ? { ...entry, focalPoint: event.target.value as AdminMediaItem["focalPoint"] } : entry))}>
                  <option value="center">Centre</option>
                  <option value="top">Top</option>
                  <option value="bottom">Bottom</option>
                </select>
              </label>
              <button onClick={() => { URL.revokeObjectURL(item.url); setMedia(current => current.filter((_, itemIndex) => itemIndex !== index)); }}>Remove preview</button>
            </div>
          </article>
        ))}
        {!media.length && (
          <div className="admin-upload-empty">
            <ImageSquare size={38} />
            <b>Your media workspace is ready</b>
            <span>Add image or video assets to inspect them and prepare their metadata.</span>
            <label className="admin-secondary">
              Choose media
              <input type="file" accept="image/*,video/mp4,video/webm" multiple onChange={onFiles} />
            </label>
          </div>
        )}
      </div>
      {existingRecords}
    </>
  );
}
