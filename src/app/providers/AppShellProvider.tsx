import { type ReactNode, useState, createContext, useContext } from 'react';

const AppShellContext = createContext<{
  collapsed: boolean;
  toggle: () => void;
}>({ collapsed: false, toggle: () => {} });

export function useAppShell() { return useContext(AppShellContext); }

export function AppShellProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <AppShellContext.Provider value={{ collapsed, toggle: () => setCollapsed(c => !c) }}>
      {children}
    </AppShellContext.Provider>
  );
}
