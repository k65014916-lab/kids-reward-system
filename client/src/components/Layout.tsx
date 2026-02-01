import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Coins, Gift, ListTodo, History, Settings } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "./ui/button";
import { getLoginUrl } from "@/const";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  
  // Get first child for coin balance display
  const { data: childrenList } = trpc.child.list.useQuery();
  const firstChild = childrenList?.[0];
  
  const { data: exchangeRate } = trpc.settings.getExchangeRate.useQuery();

  const navItems = [
    { path: "/", label: "Home", icon: Gift },
    { path: "/rewards", label: "Rewards", icon: Gift },
    { path: "/tasks", label: "Tasks", icon: ListTodo },
    { path: "/history", label: "History", icon: History },
  ];

  if (user?.role === "admin") {
    navItems.push({ path: "/parent", label: "Parent", icon: Settings });
  }

  return (
    <div className="min-h-screen flex flex-col retro-grid">
      {/* Header with coin balance */}
      <header className="pixel-border-primary bg-card sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <h1 className="text-primary cursor-pointer hover:text-secondary transition-colors">
                KIDS REWARD
              </h1>
            </Link>
            
            <div className="flex items-center gap-6">
              {/* Exchange rate display */}
              {exchangeRate && (
                <div className="hidden sm:block text-xs text-muted-foreground">
                  1 EURO = {exchangeRate} COINS
                </div>
              )}
              
              {/* Coin balance */}
              {firstChild && (
                <div className="flex items-center gap-2 pixel-border bg-background px-4 py-2">
                  <Coins className="w-5 h-5 text-[oklch(0.75_0.20_60)]" />
                  <span className="coin-display">{firstChild.coinBalance}</span>
                </div>
              )}
              
              {!isAuthenticated && (
                <Button asChild variant="default" size="sm">
                  <a href={getLoginUrl()}>Login</a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-card border-b-4 border-border sticky top-[72px] z-40">
        <div className="container">
          <div className="flex gap-2 overflow-x-auto py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}>
                  <Button
                    variant={isActive ? "default" : "outline"}
                    size="sm"
                    className="whitespace-nowrap gap-2"
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 container py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t-4 border-border py-6">
        <div className="container text-center text-xs text-muted-foreground">
          <p>TEACHING RESPONSIBILITY THROUGH GAMIFICATION</p>
          <p className="mt-2">© 2026 KIDS REWARD SYSTEM</p>
        </div>
      </footer>
    </div>
  );
}
