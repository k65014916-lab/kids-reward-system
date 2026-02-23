import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut } from "lucide-react";
import Layout from "@/components/Layout";
import { useAuth } from "@/_core/hooks/useAuth";

export default function UndefinedUser() {
  const { user, logout } = useAuth();

  return (
    <Layout>
      <div className="space-y-8 max-w-2xl mx-auto">
        <Card className="pixel-border bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-600">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="text-6xl">❓</div>
            </div>
            <CardTitle className="text-3xl text-yellow-400">UNDEFINED USER</CardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              Welcome, {user?.name}! Your account is awaiting role assignment.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-primary">What happens next?</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <Badge className="mt-1">1</Badge>
                  <span>An administrator will review your account</span>
                </li>
                <li className="flex items-start gap-3">
                  <Badge className="mt-1">2</Badge>
                  <span>You will be assigned a role (Parent or Child)</span>
                </li>
                <li className="flex items-start gap-3">
                  <Badge className="mt-1">3</Badge>
                  <span>You will gain access to your personal dashboard</span>
                </li>
              </ul>
            </div>

            <div className="bg-background/50 p-4 rounded border border-border">
              <p className="text-sm text-muted-foreground">
                <strong>Status:</strong> Pending role assignment
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                <strong>Account:</strong> {user?.email || user?.name}
              </p>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              <p>Please wait for an administrator to assign your role.</p>
              <p className="mt-2">You will be automatically redirected once your role is set.</p>
            </div>

            <div className="pt-4 border-t border-border">
              <Button
                onClick={() => user && logout()}
                variant="destructive"
                className="w-full"
              >
                <LogOut className="w-4 h-4 mr-2" />
                LOGOUT
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
