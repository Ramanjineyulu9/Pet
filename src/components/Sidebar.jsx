import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const navItems = [
  // Restaurant Items
  { to: '/dashboard', icon: '📊', label: 'Dashboard', section: 'MAIN', roles: ['admin', 'manager'], business: 'restaurant' },
  { to: '/billing', icon: '🧾', label: 'New Order', section: 'MAIN', roles: ['admin', 'manager', 'bearer'], business: 'restaurant' },
  { to: '/tables', icon: '🍽️', label: 'Table View', section: 'MAIN', roles: ['admin', 'manager', 'bearer'], business: 'restaurant' },
  { to: '/kot', icon: '📋', label: 'KOT Kitchen', section: 'MAIN', roles: ['admin', 'manager', 'kitchen'], business: 'restaurant' },
  // Bakery Items
  { to: '/bakery-dashboard', icon: '🍩', label: 'Bakery Dashboard', section: 'MAIN', roles: ['admin', 'manager'], business: 'bakery' },
  { to: '/bakery-billing', icon: '🏪', label: 'Bakery POS', section: 'MAIN', roles: ['admin', 'manager', 'bearer'], business: 'bakery' },
  { to: '/bakery-calendar', icon: '📅', label: 'Advance Orders', section: 'MAIN', roles: ['admin', 'manager', 'kitchen'], business: 'bakery' },
  // Shared
  { to: '/menu', icon: '🍕', label: 'Menu Manager', section: 'MANAGE', roles: ['admin', 'manager'] },
  { to: '/inventory', icon: '📦', label: 'Inventory', section: 'MANAGE', roles: ['admin', 'manager'] },
  { to: '/reports', icon: '📈', label: 'Reports', section: 'MANAGE', roles: ['admin', 'manager'] },
  { to: '/settings', icon: '⚙️', label: 'Settings', section: 'MANAGE', roles: ['admin'] },
];

export default function Sidebar() {
  const { settings } = useApp();
  const { user, logout } = useAuth();
  const restName = settings?.restaurant_name || 'My Restaurant';
  const initial = restName.charAt(0).toUpperCase();

  const sections = ['MAIN', 'MANAGE'];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🍽️</div>
        <div className="sidebar-logo-text">
          <strong>ZustServe</strong>
          <span>Restaurant POS</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {sections.map(section => {
          const sectionItems = navItems.filter(i => {
            const matchSection = i.section === section;
            const matchRole = !i.roles || i.roles.includes(user?.role);
            const matchBusiness = !i.business || i.business === settings?.business_type || i.business === useAuth().businessType; // handle setting or local selection
            
            // Prefer local businessType from auth context
            const activeBusiness = useAuth().businessType || 'restaurant';
            const finalMatchBusiness = !i.business || i.business === activeBusiness;

            return matchSection && matchRole && finalMatchBusiness;
          });

          if (sectionItems.length === 0) return null;

          return (
            <div key={section}>
              <div className="nav-section-label">{section}</div>
              {sectionItems.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/dashboard'}
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                >
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-restaurant">
          <div className="sidebar-avatar">{initial}</div>
          <div className="sidebar-restaurant-info">
            <strong>{restName}</strong>
            <span>{user?.name || 'Admin'}</span>
          </div>
        </div>
        <div style={{ padding: '0 10px', marginTop: '10px' }}>
          <button
            onClick={logout}
            style={{ padding: '8px 12px', width: '100%', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
