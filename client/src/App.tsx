import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { SoundProvider } from "./contexts/SoundContext";
import { useEffect } from "react";

import Home from "./pages/Home";
import RewardStore from "./pages/RewardStore";
import Tasks from "./pages/Tasks";
import TransactionHistory from "./pages/TransactionHistory";
import ParentPanel from "./pages/ParentPanel";
import ChildPanel from "./pages/ChildPanel";
import ProfileRouter from "./pages/ProfileRouter";
import UndefinedUser from "./pages/UndefinedUser";
import CommandCenter from "./pages/CommandCenter";
import { Login } from "./pages/Login";
import { useAuth } from "./_core/hooks/useAuth";

function Router() {
  const { user, loading } = useAuth();
  const [location] = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [location]);

  return (
    <Switch>
      <Route path={"/login"} component={Login} />
      <Route path={"/"} component={Home} />
      <Route path={"/rewards"} component={RewardStore} />
      <Route path={"/tasks"} component={Tasks} />
      <Route path={"/history"} component={TransactionHistory} />
      <Route path={"/profile"} component={ProfileRouter} /> {/* Redirects to /parent or /child */}
      <Route path={"/parent"} component={ParentPanel} />
      <Route path={"/child"} component={ChildPanel} />
      <Route path={"/command"} component={CommandCenter} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <SoundProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </SoundProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
