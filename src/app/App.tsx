import { type ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import '@/styles/components.css';
import './layouts/appshell.css';
import { AppRouter } from './router';
import { AppShellProvider, useAppShell } from './providers/AppShellProvider';
import { Sidebar, TopBar } from './layouts/AppShell';
import { PrototypeFlowLauncher } from './components/PrototypeFlowLauncher';

function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const { collapsed, toggle } = useAppShell();
  return (
    <div className="app-layout">
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <div className="main-area">
        <TopBar onToggleSidebar={toggle} collapsed={collapsed} />
        <div className="page-content">{children}</div>
      </div>
      <PrototypeFlowLauncher />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShellProvider>
        <AppRouter layout={AuthenticatedLayout} />
      </AppShellProvider>
    </BrowserRouter>
  );
}
