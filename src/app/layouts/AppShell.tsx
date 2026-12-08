
import { useState } from 'react';
import { NavLink, useLocation, Link, useNavigate } from 'react-router-dom';
import {
  PanelLeftClose,
  PanelLeft,
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Settings as SettingsIcon,
} from 'lucide-react';

import { navSections } from '../navigation';
import { notifications } from '@/data/mockData';
import { Avatar } from '@/components/ui/Avatar';
import {
  BrandLogo,
  AincuruSealBadge,
} from '@/components/common/BrandLogo';
import { useAuthContext } from '@/context/AuthContext';

import './appshell.css';

function Logo() {
  return (
    <Link
      to="/dashboard"
      style={{
        textDecoration: 'none',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <BrandLogo variant="horizontal" height={36} showSubtitle />
    </Link>
  );
}

export function Sidebar({
  collapsed,
  onToggle: _onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const location = useLocation();
  const { user } = useAuthContext();

  // UserRole is a string, not an object.
  const isAdmin = user?.role === 'Admin';

  const adminOnlyPaths = [
    '/admin/users',
    '/admin/employee-management',
    '/admin/user-requests',
  ];

  const visibleSections = navSections
    .map(section => ({
      ...section,
      items: section.items.filter(
        item => !adminOnlyPaths.includes(item.path) || isAdmin
      ),
    }))
    .filter(section => section.items.length > 0);

  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};

    visibleSections.forEach((_, i) => {
      map[i] = true;
    });

    return map;
  });

  const [openSub, setOpenSub] = useState<Record<string, boolean>>({});

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div
        className="sidebar-header"
        style={{
          padding: collapsed ? 0 : '0 14px',
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}
      >
        {!collapsed ? (
          <Logo />
        ) : (
          <Link
            to="/dashboard"
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BrandLogo variant="square" height={36} />
          </Link>
        )}
      </div>

      <nav className="sidebar-nav">
        {visibleSections.map((section, si) => {
          const isExpanded = collapsed || (expanded[si] ?? true);

          return (
            <div key={si} className="sidebar-section">
              {!collapsed && (
                <button
                  className="sidebar-section-title"
                  onClick={() =>
                    setExpanded(p => ({
                      ...p,
                      [si]: !(p[si] ?? true),
                    }))
                  }
                >
                  {section.title}

                  <ChevronDown
                    size={14}
                    style={{
                      transform: isExpanded
                        ? 'rotate(0deg)'
                        : 'rotate(-90deg)',
                      transition: 'transform 0.15s',
                    }}
                  />
                </button>
              )}

              {isExpanded &&
                section.items.map(item => {
                  const Icon = item.icon;

                  const active =
                    location.pathname === item.path ||
                    (item.path !== '/dashboard' &&
                      location.pathname.startsWith(item.path));

                  const hasChildren = !!item.children?.length && !collapsed;
                  const subOpen = hasChildren && (openSub[item.path] ?? active);

                  return (
                    <div key={item.path}>
                      <div className="sidebar-item-row">
                        <NavLink
                          to={item.path}
                          end={hasChildren}
                          className={`sidebar-item ${
                            active ? 'sidebar-item-active' : ''
                          }`}
                          style={hasChildren ? { flex: 1, paddingRight: 30 } : undefined}
                          {...(collapsed ? { 'data-tip': item.label } : {})}
                        >
                          <Icon size={18} style={{ flexShrink: 0 }} />

                          {!collapsed && <span>{item.label}</span>}
                        </NavLink>
                        {hasChildren && (
                          <button
                            type="button"
                            className="sidebar-sub-toggle"
                            aria-label={subOpen ? `Hide ${item.label} menu` : `Show ${item.label} menu`}
                            aria-expanded={subOpen}
                            onClick={() => setOpenSub(s => ({ ...s, [item.path]: !subOpen }))}
                          >
                            <ChevronDown
                              size={14}
                              style={{ transform: subOpen ? 'rotate(0deg)' : 'rotate(-90deg)', transition: 'transform 0.15s' }}
                            />
                          </button>
                        )}
                      </div>

                      {subOpen && (
                        <div className="sidebar-sub">
                          {item.children!.map(child => (
                            <NavLink
                              key={child.path}
                              to={child.path}
                              end
                              className={({ isActive }) => `sidebar-sub-item ${isActive ? 'is-active' : ''}`}
                            >
                              {child.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

export function TopBar({
  onToggleSidebar,
  collapsed,
}: {
  onToggleSidebar: () => void;
  collapsed: boolean;
}) {
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuthContext();

  const unread = notifications.filter(n => !n.read).length;

  const displayName = user?.fullName?.trim() || 'User';

  // UserRole is already the display label.
  const displayRole = user?.role || 'Unknown role';

  const displayEmail = user?.email || '';

  // Generate initials from the available user name.
  const initials =
    displayName !== 'User'
      ? displayName
          .split(/\s+/)
          .filter(Boolean)
          .map((part: string) => part.charAt(0))
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : 'U';

  const crumbs = buildBreadcrumbs(location.pathname);

  const handleLogout = () => {
    setShowProfile(false);
    logout();
    // Discard in-memory customer and lead records when the session ends.
    window.location.replace('/login');
  };

  return (
    <header className="topbar">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flex: 1,
        }}
      >
        <button
          className="btn btn-ghost btn-icon"
          onClick={onToggleSidebar}
          {...(
            collapsed
              ? { 'data-tip': 'Expand sidebar' }
              : { 'data-tip': 'Collapse sidebar' }
          )}
        >
          {collapsed ? (
            <PanelLeft size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </button>

        <nav className="topbar-crumbs">
          {crumbs.map((c, i) => (
            <span
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {c.to ? (
                <Link
                  to={c.to}
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {c.label}
                </Link>
              ) : (
                <span
                  style={{
                    color: 'var(--text-primary)',
                    fontWeight: 500,
                  }}
                >
                  {c.label}
                </span>
              )}

              {i < crumbs.length - 1 && (
                <span style={{ color: 'var(--text-muted)' }}>/</span>
              )}
            </span>
          ))}
        </nav>
      </div>

      <div className="topbar-right">
        {/* Global search */}
        <button
          type="button"
          className="topbar-search"
          onClick={() => setShowSearch(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            width: '100%',
            maxWidth: 340,
            minWidth: 0,
            height: 38,
            padding: '0 12px',
            boxSizing: 'border-box',
            overflow: 'hidden',
            cursor: 'pointer',
            flex: '0 1 340px',
          }}
        >
          <Search
            size={16}
            style={{
              color: 'var(--text-muted)',
              flexShrink: 0,
            }}
          />

          <span
            style={{
              flex: 1,
              minWidth: 0,
              fontSize: 13,
              color: 'var(--text-muted)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textAlign: 'left',
            }}
          >
            Search customers, applications, leads…
          </span>

          <kbd
            style={{
              flexShrink: 0,
              fontSize: 11,
              color: 'var(--text-muted)',
              background: 'var(--surface-3)',
              padding: '3px 6px',
              borderRadius: 4,
              border: '1px solid var(--border)',
              whiteSpace: 'nowrap',
              lineHeight: 1.2,
            }}
          >
            ⌘K
          </kbd>
        </button>

        {/* Help */}
        <button
          className="btn btn-ghost btn-icon"
          {...{ 'data-tip': 'Help' }}
        >
          <HelpCircle size={18} />
        </button>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => setShowNotif(!showNotif)}
            {...{ 'data-tip': 'Notifications' }}
          >
            <Bell size={18} />

            {unread > 0 && (
              <span className="topbar-badge">{unread}</span>
            )}
          </button>

          {showNotif && (
            <>
              <div
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 90,
                }}
                onClick={() => setShowNotif(false)}
              />

              <div className="topbar-dropdown topbar-notifications">
                <div
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--border)',
                    fontWeight: 600,
                    fontSize: 14,
                  }}
                >
                  Notifications
                </div>

                {notifications.map(n => (
                  <div
                    key={n.id}
                    className={`notif-item ${
                      !n.read ? 'notif-unread' : ''
                    }`}
                    onClick={() => setShowNotif(false)}
                  >
                    <div
                      style={{
                        fontWeight: 500,
                        fontSize: 13,
                      }}
                    >
                      {n.title}
                    </div>

                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                        marginTop: 2,
                      }}
                    >
                      {n.description}
                    </div>

                    <div
                      style={{
                        fontSize: 11,
                        color: 'var(--text-muted)',
                        marginTop: 4,
                      }}
                    >
                      {n.time}
                    </div>
                  </div>
                ))}

                <Link
                  to="/notifications"
                  onClick={() => setShowNotif(false)}
                  style={{
                    display: 'block',
                    padding: '10px 16px',
                    textAlign: 'center',
                    fontSize: 13,
                    color: 'var(--orange-deep)',
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  View all notifications
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Authenticated user profile */}
        <div style={{ position: 'relative' }}>
          <button
            className="topbar-profile"
            onClick={() => setShowProfile(!showProfile)}
          >
            <Avatar initials={initials} size={32} />

            <div
              style={{
                lineHeight: 1.2,
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                {displayName}
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: 'var(--text-muted)',
                }}
              >
                {displayRole}
              </div>
            </div>

            <ChevronDown size={14} />
          </button>

          {showProfile && (
            <>
              <div
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 90,
                }}
                onClick={() => setShowProfile(false)}
              />

              <div
                className="topbar-dropdown"
                style={{ minWidth: 220 }}
              >
                <div
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div
                    style={{
                      fontWeight: 500,
                      fontSize: 14,
                    }}
                  >
                    {displayName}
                  </div>

                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-muted)',
                    }}
                  >
                    {displayEmail}
                  </div>

                  <div style={{ marginTop: 8 }}>
                    <AincuruSealBadge size={20} />
                  </div>
                </div>

                <div
                  className="dropdown-item"
                  onClick={() => {
                    setShowProfile(false);
                    navigate('/profile');
                  }}
                >
                  <UserIcon size={16} /> My Profile
                </div>

                <div
                  className="dropdown-item"
                  onClick={() => {
                    setShowProfile(false);
                    navigate('/admin/settings');
                  }}
                >
                  <SettingsIcon size={16} /> Settings
                </div>

                <div
                  style={{
                    borderTop: '1px solid var(--border)',
                    marginTop: 4,
                    paddingTop: 4,
                  }}
                >
                  <div
                    className="dropdown-item"
                    onClick={handleLogout}
                    style={{ color: 'var(--error)' }}
                  >
                    <LogOut size={16} /> Sign out
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {showSearch && (
        <GlobalSearchOverlay
          onClose={() => setShowSearch(false)}
        />
      )}
    </header>
  );
}

function GlobalSearchOverlay({
  onClose,
}: {
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 80,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--white)',
          borderRadius: 'var(--radius-xl)',
          width: 560,
          maxWidth: '90vw',
          boxShadow: 'var(--shadow-lg)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <input
          className="input"
          style={{
            height: 48,
            fontSize: 16,
            border: 'none',
            borderBottom: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
          }}
          placeholder="Search customers, applications, leads…"
          value={q}
          onChange={e => setQ(e.target.value)}
          autoFocus
        />

        <div style={{ padding: 16 }}>
          <div
            style={{
              fontSize: 12,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              marginBottom: 8,
            }}
          >
            Quick links
          </div>

          <div
            className="dropdown-item"
            onClick={() => {
              onClose();
              navigate('/applications');
            }}
          >
            All Applications
          </div>

          <div
            className="dropdown-item"
            onClick={() => {
              onClose();
              navigate('/leads');
            }}
          >
            Leads
          </div>

          <div
            className="dropdown-item"
            onClick={() => {
              onClose();
              navigate('/customers');
            }}
          >
            Customers
          </div>

          <div
            className="dropdown-item"
            onClick={() => {
              onClose();
              navigate('/automation');
            }}
          >
            Workflow Monitor
          </div>
        </div>
      </div>
    </div>
  );
}

function buildBreadcrumbs(
  path: string
): { label: string; to?: string }[] {
  const parts = path.split('/').filter(Boolean);

  if (parts.length === 0) {
    return [{ label: 'Dashboard' }];
  }

  const labelMap: Record<string, string> = {
    dashboard: 'Dashboard',
    inbox: 'WhatsApp Inbox',
    leads: 'Leads',
    customers: 'Customers',
    'follow-ups': 'Follow-ups',
    applications: 'Applications',
    review: 'Review Queue',
    services: 'Services',
    documents: 'Documents',
    payments: 'Payments',
    billing: 'Quotes & Invoices',
    automation: 'Automation',
    team: 'Team',
    reports: 'Reports',
    admin: 'Administration',
    new: 'New',
    tasks: 'Tasks',
    runs: 'Run History',
    checkpoints: 'Human Checkpoints',
    reconciliation: 'Failure Reconciliation',
    udyam: 'MSME / Udyam',
    integrations: 'Integrations',
    users: 'Users & Roles',
    settings: 'Settings',
    security: 'Security & Retention',
    audit: 'Audit Logs',
    notifications: 'Notifications',
    profile: 'My Profile',
    form: 'Requirements Form',
    requirements: 'Application form',
    data: 'Application Data',
    'auto-fill-review': 'Auto-fill review',
    'missing-info': 'Missing information',
    validation: 'Validation',
    intelligence: 'Document review',
    gst: 'GST Registration',
  };

  return parts.map((p, i) => {
    const to = '/' + parts.slice(0, i + 1).join('/');

    return {
      label: labelMap[p] || (/^\d+$/.test(p) ? `#${p}` : p.charAt(0).toUpperCase() + p.slice(1).replace(/-/g, ' ')),
      to: i < parts.length - 1 ? to : undefined,
    };
  });
}
