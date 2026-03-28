import { trpc } from "@/lib/trpc";
import { Coins, Gift, ListTodo, History, Settings, User, Menu, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "./ui/button";
import { getLoginUrl } from "@/const";
import { AchievementProgressBar } from "./AchievementProgressBar";
import { useState, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { PWAInstallButton } from "./PWAInstallButton";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Get first child for coin balance display
  const { data: childrenList } = trpc.child.list.useQuery();
  const firstChild = childrenList?.[0];
  
  const { data: exchangeRate } = trpc.settings.getExchangeRate.useQuery();
  
  // Get unread counts for notifications
  const { data: unreadRewards } = trpc.reward.getUnviewedCount.useQuery();
  const { data: unreadTasks } = trpc.task.getUnviewedCount.useQuery();
  
  // Memoize notification indicators
  const hasUnreadRewards = useMemo(() => (unreadRewards ?? 0) > 0, [unreadRewards]);
  const hasUnreadTasks = useMemo(() => (unreadTasks ?? 0) > 0, [unreadTasks]);

  const primaryNavItems = [
    { path: "/", label: "HOME", icon: Gift, hasNotification: false },
    { path: "/rewards", label: "LOOT", icon: Gift, hasNotification: hasUnreadRewards },
    { path: "/tasks", label: "MISSIONS", icon: ListTodo, hasNotification: hasUnreadTasks },
  ];

  const secondaryNavItems: Array<{ path: string; label: string; icon: any; hasNotification?: boolean }> = [];

  // Show LOG tab only for parents and admins, not for children
  if (user?.status === 'parent' || user?.role === 'admin') {
    secondaryNavItems.push({ path: "/history", label: "Log", icon: History, hasNotification: false });
  }

  // Show COMMAND only for parents and admins, not for children
  if (isAuthenticated && user?.status !== 'child') {
    const commandPath = "/parent";
    secondaryNavItems.push({ path: commandPath, label: "COMMAND", icon: Settings, hasNotification: false });
  }

  // Show Profile only for non-admin users
  if (user?.role !== "admin" && isAuthenticated) {
    // Children go to /child panel, parents/others go to /profile
    const profilePath = user?.status === 'child' ? '/child' : '/profile';
    secondaryNavItems.push({ path: profilePath, label: "Profile", icon: User, hasNotification: false });
  }

  const allNavItems = [...primaryNavItems, ...secondaryNavItems];

  return (
    <div className="min-h-screen flex flex-col retro-grid pb-16 md:pb-0">
      {/* Header with coin balance - Compact on mobile */}
      <header className="pixel-border-primary bg-card z-50">
        <div className="container py-1 md:py-4">
          <div className="flex items-center justify-between gap-1 md:gap-6">
            <Link href="/">
              <h1 className="text-primary cursor-pointer hover:text-secondary transition-colors text-sm md:text-2xl font-bold whitespace-nowrap">
                <span className="hidden md:inline">⬇️ HANGAR DROP</span>
                <span className="md:hidden">⬇️ HANGAR</span>
              </h1>
            </Link>
            
            <div className="flex items-center gap-1 md:gap-6">
              {/* Exchange rate display - hidden on mobile */}
              {exchangeRate && (
                <div className="hidden md:block text-xs text-muted-foreground">
                  1 EURO = {exchangeRate} COINS
                </div>
              )}
              
              {/* Coin balance - compact on mobile */}
              {isAuthenticated && firstChild && (
                <div className="flex items-center gap-0.5 md:gap-2 pixel-border bg-background px-1.5 md:px-4 py-0.5 md:py-2">
                  <Coins className="w-3.5 h-3.5 md:w-5 md:h-5 text-[oklch(0.75_0.20_60)]" />
                  <span className="coin-display text-[10px] md:text-base font-semibold">{firstChild.coinBalance}</span>
                </div>
              )}
              
              {isAuthenticated && user && (
                <div className="text-xs text-muted-foreground hidden lg:block pixel-border bg-background px-3 py-2">
                  👤 {user.name}
                </div>
              )}
              
              {isAuthenticated && (
                <PWAInstallButton />
              )}
              
              {!isAuthenticated && (
                <Button asChild variant="default" size="sm">
                  <a href={getLoginUrl()}>Login</a>
                </Button>
              )}

              {/* Mobile menu button */}
              <button 
                className="md:hidden p-0.5 hover:bg-background rounded transition-colors"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Desktop Navigation - Top */}
      <nav className="hidden md:block bg-card border-b-4 border-border z-40">
        <div className="container">
          <div className="flex gap-2 overflow-x-auto py-2">
            {allNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}>
                  <Button
                    variant={isActive ? "default" : "outline"}
                    size="sm"
                    className="whitespace-nowrap gap-2 relative"
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                    {item.hasNotification && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
                    )}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Menu - Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-card border-b-4 border-border z-40">
          <div className="container py-2 flex flex-col gap-2">
            {secondaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}>
                  <Button
                    variant={isActive ? "default" : "outline"}
                    size="sm"
                    className="w-full justify-start gap-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 container py-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation - Equal width buttons */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t-4 border-border z-40">
        <div className="flex">
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            return (
              <Link key={item.path} href={item.path} className="flex-1">
                <button
                  className={`w-full flex flex-col items-center justify-center gap-0.5 py-2 transition-all min-h-[56px] relative ${
                    isActive
                      ? 'bg-primary/20 text-primary border-t-4 border-primary'
                      : 'text-muted-foreground hover:bg-background/50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[9px] font-semibold leading-tight text-center">{item.label}</span>
                  {item.hasNotification && (
                    <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full" />
                  )}
                </button>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <footer className="hidden md:block bg-card border-t-4 border-border py-6">
        <div className="container text-center text-xs text-muted-foreground">
          <p>© 2026 HANGAR DROP</p>
        </div>
      </footer>
    </div>
  );
}
