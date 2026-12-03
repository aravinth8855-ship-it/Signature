import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import SidebarContent from './SidebarContent';
import Topbar from './Topbar';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { navForRole } from '../utils/navConfig';
import * as adminService from '../services/adminService';
import '../styles/layout.css';

function pageTitleKey(pathname, role) {
  const sections = navForRole(role);
  for (const sec of sections) {
    for (const item of sec.items) {
      if (pathname === item.to || pathname.startsWith(`${item.to}/`)) return item.labelKey;
    }
  }
  return null;
}

export default function AdminLayout() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingTotal, setPendingTotal] = useState(0);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.key]);

  useEffect(() => {
    const onKey = e => { if(e.key === 'Escape') setDrawerOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const [dark,setDark] = useState(() => localStorage.getItem('vartha_admin_theme') === 'dark');
  useEffect(() => { localStorage.setItem('vartha_admin_theme',dark?'dark':'light'); document.documentElement.dataset.adminTheme=dark?'dark':'light'; return ()=>{delete document.documentElement.dataset.adminTheme;}; },[dark]);

  useEffect(() => {
    if (user.role !== 'SUPER_ADMIN') return;
    adminService
      .getPendingCounts()
      .then((res) => setPendingTotal(Object.values(res.data).reduce((a, b) => a + b, 0)))
      .catch(() => {});
  }, [user.role, location.pathname]);

  const titleKey = pageTitleKey(location.pathname, user.role);
  const title = titleKey ? t(titleKey) : t('topbar.defaultTitle');

  return (
    <div className={`app-shell ${drawerOpen?'sidebar-open':'sidebar-closed'}`}>
      <div className="admin-sidebar-slot">
        <aside className="sidebar" id="admin-sidebar" aria-hidden={!drawerOpen} inert={drawerOpen?undefined:""}>
          <SidebarContent pendingTotal={pendingTotal} onClose={()=>setDrawerOpen(false)} onNavigate={()=>setDrawerOpen(false)} />
        </aside>
      </div>
      {drawerOpen && <button className="admin-sidebar-overlay" aria-label="Close navigation" onClick={()=>setDrawerOpen(false)} />}
      <div className="app-main">
        <Topbar title={title} drawerOpen={drawerOpen} onOpenDrawer={()=>setDrawerOpen(v=>!v)} dark={dark} onTheme={()=>setDark(v=>!v)} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
