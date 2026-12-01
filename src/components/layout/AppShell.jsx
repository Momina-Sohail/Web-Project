import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useAuth } from '../../context/AuthContext';
import { DemoModeBanner, ErrorBanner } from '../ui/StateViews';

export function AppShell({
  activeTab,
  onSelectTab,
  pageTitle,
  searchQuery,
  onSearchChange,
  breachedCount,
  atRiskOrBreachedCount,
  alertTickets = [],
  onSelectTicket,
  onSwitchRole,
  onLogout,
  globalError,
  onDismissError,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { role } = useAuth();

  return (
    <div className="flex min-h-screen bg-[#080B12] text-[#F8FAFC]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        userRole={role}
        breachedCount={breachedCount}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          pageTitle={pageTitle}
          activeTab={activeTab}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onOpenMobile={() => setMobileOpen(true)}
          atRiskOrBreachedCount={atRiskOrBreachedCount}
          alertTickets={alertTickets}
          onSelectTicket={onSelectTicket}
          onNavigateTickets={() => onSelectTab('tickets')}
          onNavigateSla={() => onSelectTab('sla')}
          onSwitchRole={onSwitchRole}
          onLogout={onLogout}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <DemoModeBanner />
          {globalError && (
            <div className="mb-5">
              <ErrorBanner
                title={globalError.title}
                message={globalError.message}
                onDismiss={onDismissError}
              />
            </div>
          )}
          <div key={activeTab} className="cf-page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
