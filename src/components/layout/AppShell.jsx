import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useAuth } from '../../context/AuthContext';

export function AppShell({
  activeTab,
  onSelectTab,
  pageTitle,
  searchQuery,
  onSearchChange,
  breachedCount,
  atRiskOrBreachedCount,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { role } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        userRole={role}
        breachedCount={breachedCount}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          pageTitle={pageTitle}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onOpenMobile={() => setMobileOpen(true)}
          atRiskOrBreachedCount={atRiskOrBreachedCount}
          onNavigateTickets={() => onSelectTab('tickets')}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
