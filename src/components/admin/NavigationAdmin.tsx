import { ArrowDown, ArrowUp, Plus, Trash } from "@phosphor-icons/react";

type MenuItem = { id: number; label: string; path: string };

type Props = {
  menu: MenuItem[];
  setMenu: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  onNotice: (message: string) => void;
};

export default function NavigationAdmin({ menu, setMenu, onNotice }: Props) {
  return (
    <>
      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">SITE STRUCTURE</span>
          <h1>Menus & sidebar</h1>
          <p>Manage navigation labels, destinations and menu order.</p>
        </div>
        <button className="admin-primary" onClick={() => setMenu(items => [...items, { id: Date.now(), label: "New link", path: "/new-link" }])}>
          <Plus /> Add menu item
        </button>
      </div>
      <section className="admin-panel">
        {menu.map((item, index) => (
          <div className="admin-builder-row" key={item.id}>
            <span className="admin-drag">{index + 1}</span>
            <input aria-label="Menu label" value={item.label} onChange={event => setMenu(items => items.map(entry => entry.id === item.id ? { ...entry, label: event.target.value } : entry))} />
            <input aria-label="Menu URL" value={item.path} onChange={event => setMenu(items => items.map(entry => entry.id === item.id ? { ...entry, path: event.target.value } : entry))} />
            <button aria-label="Move up" disabled={!index} onClick={() => setMenu(items => { const next = [...items]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next; })}><ArrowUp /></button>
            <button aria-label="Move down" disabled={index === menu.length - 1} onClick={() => setMenu(items => { const next = [...items]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; return next; })}><ArrowDown /></button>
            <button aria-label="Remove item" onClick={() => setMenu(items => items.filter(entry => entry.id !== item.id))}><Trash /></button>
          </div>
        ))}
        <button className="admin-primary" onClick={() => onNotice("Navigation draft saved in this browser only.")}>Save navigation draft</button>
      </section>
    </>
  );
}
