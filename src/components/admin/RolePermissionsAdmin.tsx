type RolePermissionsAdminProps = {
  role: string;
  setRole: (role: string) => void;
  permissions: Record<string, string>;
  setPermissions: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setNotice: (message: string) => void;
};

const roles = ["Administrator", "Content editor", "Sales", "Operations", "Finance", "Partner manager", "Read only"];
const sections = ["Packages", "Media", "Homepage", "Enquiries", "Bookings", "Quotations", "Departures", "Suppliers", "Finance", "Reports", "Partners", "Settings"];
const accessLevels = ["Full access", "View", "Edit", "Approve", "No access"];

export default function RolePermissionsAdmin({ role, setRole, permissions, setPermissions, setNotice }: RolePermissionsAdminProps) {
  return (
    <>
      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">ACCESS GOVERNANCE</span>
          <h1>Team &amp; permissions</h1>
          <p>Review role capabilities. Enforcement requires server-side authorization.</p>
        </div>
        <button className="admin-primary" onClick={() => setNotice("Role configuration saved locally only.")}>Save role draft</button>
      </div>
      <section className="admin-panel">
        <label>
          Role
          <select value={role} onChange={event => setRole(event.target.value)}>
            {roles.map(item => <option key={item}>{item}</option>)}
          </select>
        </label>
        <div className="admin-permission-grid">
          {sections.map(section => (
            <label key={section}>
              {section}
              <select
                value={permissions[role + ":" + section] ?? (role === "Administrator" ? "Full access" : "No access")}
                onChange={event => setPermissions(current => ({ ...current, [role + ":" + section]: event.target.value }))}
              >
                {accessLevels.map(level => <option key={level}>{level}</option>)}
              </select>
            </label>
          ))}
        </div>
        <p className="admin-hint">Demo only: these permission drafts are held in the current browser session. They do not enforce access or protect APIs. Production authorization must be implemented and validated on the server.</p>
      </section>
    </>
  );
}
