import { useAuth } from "@/_core/hooks/useAuth";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { User, AlertCircle } from "lucide-react";
import ParentProfile from "./ParentProfile";
import ChildProfile from "./ChildProfile";

/**
 * ProfileRouter - Routes to the correct profile component based on user status
 * - If user is a parent: shows ParentProfile
 * - If user is a child: shows ChildProfile
 * - If user status is undefined: shows error message
 */
export default function ProfileRouter() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <Card className="pixel-border text-center py-12">
          <CardContent>
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-destructive">Not authenticated</p>
            <p className="text-sm text-muted-foreground mt-2">
              Please log in to view your profile.
            </p>
          </CardContent>
        </Card>
      </Layout>
    );
  }

  // Route based on user status
  if (user.status === "parent") {
    return <ParentProfile />;
  }

  if (user.status === "child") {
    return <ChildProfile />;
  }

  // User status is undefined
  return (
    <Layout>
      <Card className="pixel-border text-center py-12">
        <CardContent>
          <User className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <p className="text-destructive">Profile not available</p>
          <p className="text-sm text-muted-foreground mt-2">
            Your account role has not been assigned yet. Please contact an administrator.
          </p>
        </CardContent>
      </Card>
    </Layout>
  );
}
