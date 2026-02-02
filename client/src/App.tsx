import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import RewardStore from "./pages/RewardStore";
import Tasks from "./pages/Tasks";
import TransactionHistory from "./pages/TransactionHistory";
import ParentPanel from "./pages/ParentPanel";
import ChildProfile from "./pages/ChildProfile";
import UndefinedUser from "./pages/UndefinedUser";
import AdminDashboard from "./pages/AdminDashboard";
import ChildDashboard from "./pages/ChildDashboard";
import ParentDashboard from "./pages/ParentDashboard";
import { useAuth } from "./_core/hooks/useAuth";

function Router() {
  const { user, loading } = useAuth();

  // Show undefined user page if status is undefined
  if (!loading && user?.status === "undefined") {
    return <UndefinedUser />;
  }

  // Show admin dashboard for admins
  if (!loading && user?.role === "admin") {
    return <AdminDashboard />;
  }

  // Show child dashboard for children
  if (!loading && user?.status === "child") {
    return <ChildDashboard />;
  }

  // Show parent dashboard for parents
  if (!loading && user?.status === "parent") {
    return <ParentDashboard />;
  }

  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/rewards"} component={RewardStore} />
      <Route path={"/tasks"} component={Tasks} />
      <Route path={"/history"} component={TransactionHistory} />
      <Route path={"/profile"} component={ChildProfile} />
      <Route path={"/parent"} component={ParentPanel} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
