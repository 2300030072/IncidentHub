import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Pencil,
  X,
  Menu,
} from "lucide-react";
import api from "./services/api";

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("incidenthub_user"));
    } catch {
      return null;
    }
  });
  const login = (data) => {
    sessionStorage.setItem("incidenthub_token", data.token);
    sessionStorage.setItem("incidenthub_user", JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => {
    sessionStorage.removeItem("incidenthub_token");
    sessionStorage.removeItem("incidenthub_user");
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function Shell({ children }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate("/login");
  };
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <Link to="/" className="brand">
          <span className="brand-mark">
            <ShieldAlert size={21} />
          </span>
          <span>
            Incident<span className="brand-light">Hub</span>
          </span>
        </Link>
        <div className="nav-caption">WORKSPACE</div>
        <NavLink
          to="/"
          end
          className="nav-link"
          onClick={() => setMobileOpen(false)}
        >
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>
        <NavLink
          to="/incidents"
          className="nav-link"
          onClick={() => setMobileOpen(false)}
        >
          <ClipboardList size={18} /> All incidents
        </NavLink>
        <NavLink
          to="/incidents/new"
          className="nav-link"
          onClick={() => setMobileOpen(false)}
        >
          <Plus size={18} /> Create incident
        </NavLink>
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="profile-info">
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
          <button className="logout-button" onClick={signOut}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>
      {mobileOpen && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}
      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <Menu />
          </button>
          <div>
            <span className="topbar-label">INCIDENT MANAGEMENT</span>
            <h2>Workspace</h2>
          </div>
          <div className="topbar-user">
            <span className="online-dot" />
            {user?.name}
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post(
        `/auth/${isRegister ? "register" : "login"}`,
        form,
      );
      login(data);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect. Check that the backend is running.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/login" className="brand auth-brand">
          <span className="brand-mark">
            <ShieldAlert size={21} />
          </span>
          <span>
            Incident<span className="brand-light">Hub</span>
          </span>
        </Link>
        <div className="auth-heading">
          <span className="eyebrow">INCIDENT RESPONSE, SIMPLIFIED</span>
          <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
          <p>
            {isRegister
              ? "Set up your workspace and start tracking incidents."
              : "Sign in to manage and resolve your incidents."}
          </p>
        </div>
        <form onSubmit={submit} className="form-stack">
          {isRegister && (
            <label>
              Full name
              <input
                name="name"
                value={form.name}
                onChange={change}
                placeholder="Your name"
                required
                maxLength="80"
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={change}
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={change}
              placeholder="At least 8 characters"
              minLength="8"
              required
            />
          </label>
          {error && <div className="alert-error">{error}</div>}
          <button
            className="button button-primary button-wide"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to IncidentHub?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
      <div className="auth-footer">
        IncidentHub · Incident management workspace
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, tone, note }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={20} />
      </div>
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([api.get("/incidents/stats"), api.get("/incidents")])
      .then(([s, i]) => {
        setStats(s.data);
        setRecent(i.data.incidents.slice(0, 5));
      })
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load dashboard data"),
      )
      .finally(() => setLoading(false));
  }, []);
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Here's what's happening with your incidents.</p>
        </div>
        <Link to="/incidents/new" className="button button-primary">
          <Plus size={17} /> New incident
        </Link>
      </div>
      {error && <div className="alert-error">{error}</div>}
      <div className="stats-grid">
        <StatCard
          title="Total incidents"
          value={loading ? "—" : stats.total}
          icon={ClipboardList}
          tone="green"
          note="All reported incidents"
        />
        <StatCard
          title="Open"
          value={loading ? "—" : stats.open}
          icon={AlertCircle}
          tone="orange"
          note="Waiting for action"
        />
        <StatCard
          title="In progress"
          value={loading ? "—" : stats.inProgress}
          icon={Activity}
          tone="blue"
          note="Currently being handled"
        />
        <StatCard
          title="Resolved"
          value={loading ? "—" : stats.resolved}
          icon={CheckCircle2}
          tone="purple"
          note="Successfully resolved"
        />
      </div>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Recent incidents</h3>
            <p>Your latest reported incidents</p>
          </div>
          <Link to="/incidents" className="text-link">
            View all <span>→</span>
          </Link>
        </div>
        <IncidentTable incidents={recent} compact onRefresh={() => {}} />
      </section>
    </>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`status-badge status-${status.toLowerCase().replace(" ", "-")}`}
    >
      {status}
    </span>
  );
}
function PriorityBadge({ priority }) {
  return (
    <span className={`priority-badge priority-${priority.toLowerCase()}`}>
      <span /> {priority}
    </span>
  );
}

function IncidentTable({ incidents, compact = false, onEdit, onDelete }) {
  if (!incidents.length)
    return (
      <div className="empty-state">
        <ClipboardList size={30} />
        <strong>No incidents found</strong>
        <span>Create an incident to see it listed here.</span>
      </div>
    );
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>INCIDENT</th>
            <th>CATEGORY</th>
            <th>PRIORITY</th>
            <th>STATUS</th>
            <th>CREATED</th>
            {!compact && <th>ACTIONS</th>}
          </tr>
        </thead>
        <tbody>
          {incidents.map((item) => (
            <tr key={item._id}>
              <td>
                <div className="incident-title">{item.title}</div>
                <div className="incident-id">
                  #{item._id.slice(-6).toUpperCase()}
                </div>
              </td>
              <td>{item.category}</td>
              <td>
                <PriorityBadge priority={item.priority} />
              </td>
              <td>
                <StatusBadge status={item.status} />
              </td>
              <td>{new Date(item.createdAt).toLocaleDateString()}</td>
              {!compact && (
                <td>
                  <div className="row-actions">
                    <button title="Edit incident" onClick={() => onEdit(item)}>
                      <Pencil size={16} />
                    </button>
                    <button
                      title="Delete incident"
                      onClick={() => onDelete(item)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Incidents() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/incidents", {
        params: {
          search: search || undefined,
          status: status || undefined,
          priority: priority || undefined,
        },
      });
      setItems(data.incidents);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load incidents");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [search, status, priority, refresh]);
  async function remove(item) {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`))
      return;
    try {
      await api.delete(`/incidents/${item._id}`);
      setRefresh((x) => x + 1);
    } catch (e) {
      setError(e.response?.data?.message || "Delete failed");
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">WORKSPACE</span>
          <h1>All incidents</h1>
          <p>Search, review and manage reported incidents.</p>
        </div>
        <Link to="/incidents/new" className="button button-primary">
          <Plus size={17} /> New incident
        </Link>
      </div>
      <section className="panel">
        <div className="filters">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search incidents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option>Open</option>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="">All priorities</option>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Critical</option>
          </select>
        </div>
        {error && <div className="alert-error">{error}</div>}
        {loading ? (
          <div className="loading-state">Loading incidents...</div>
        ) : (
          <IncidentTable
            incidents={items}
            onEdit={setEditing}
            onDelete={remove}
          />
        )}
      </section>
      {editing && (
        <IncidentModal
          incident={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setRefresh((x) => x + 1);
          }}
        />
      )}
    </>
  );
}

function IncidentForm({ initial = {}, onSubmit, submitLabel }) {
  const [form, setForm] = useState({
    title: initial.title || "",
    description: initial.description || "",
    category: initial.category || "Technical",
    priority: initial.priority || "Medium",
    status: initial.status || "Open",
    assignedTo: initial.assignedTo || "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save incident");
    } finally {
      setLoading(false);
    }
  }
  return (
    <form className="incident-form" onSubmit={submit}>
      <div className="form-grid">
        <label className="full-field">
          Incident title
          <input
            name="title"
            value={form.title}
            onChange={change}
            required
            maxLength="120"
            placeholder="e.g. Production API unavailable"
          />
        </label>
        <label className="full-field">
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={change}
            required
            maxLength="3000"
            rows="5"
            placeholder="Describe what happened, its impact and any useful details..."
          />
        </label>
        <label>
          Category
          <select name="category" value={form.category} onChange={change}>
            <option>Technical</option>
            <option>Security</option>
            <option>Infrastructure</option>
            <option>Network</option>
            <option>Service outage</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          Priority
          <select name="priority" value={form.priority} onChange={change}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Critical</option>
          </select>
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={change}>
            <option>Open</option>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>
        </label>
        <label>
          Assigned to
          <input
            name="assignedTo"
            value={form.assignedTo}
            onChange={change}
            placeholder="Team member (optional)"
          />
        </label>
      </div>
      {error && <div className="alert-error">{error}</div>}
      <div className="form-actions">
        <button
          type="submit"
          className="button button-primary"
          disabled={loading}
        >
          {loading ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

function CreateIncident() {
  const navigate = useNavigate();
  async function create(form) {
    await api.post("/incidents", form);
    navigate("/incidents");
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">NEW RECORD</span>
          <h1>Create incident</h1>
          <p>Capture the details so your team can investigate.</p>
        </div>
        <Link to="/incidents" className="button button-secondary">
          Cancel
        </Link>
      </div>
      <section className="panel form-panel">
        <IncidentForm onSubmit={create} submitLabel="Create incident" />
      </section>
    </>
  );
}

function IncidentModal({ incident, onClose, onSaved }) {
  async function save(form) {
    await api.put(`/incidents/${incident._id}`, form);
    onSaved();
  }
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-heading">
          <div>
            <h3>Edit incident</h3>
            <p>Update incident details and status.</p>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X />
          </button>
        </div>
        <IncidentForm
          initial={incident}
          onSubmit={save}
          submitLabel="Save changes"
        />
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="empty-state">
      <h2>Page not found</h2>
      <Link to="/">Return to dashboard</Link>
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <AuthPage mode="login" />}
      />
      <Route
        path="/register"
        element={
          user ? <Navigate to="/" replace /> : <AuthPage mode="register" />
        }
      />
      <Route
        path="/"
        element={
          <Protected>
            <Shell>
              <Dashboard />
            </Shell>
          </Protected>
        }
      />
      <Route
        path="/incidents"
        element={
          <Protected>
            <Shell>
              <Incidents />
            </Shell>
          </Protected>
        }
      />
      <Route
        path="/incidents/new"
        element={
          <Protected>
            <Shell>
              <CreateIncident />
            </Shell>
          </Protected>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
