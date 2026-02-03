import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { CheckCircle, AlertCircle, ChevronRight, User, Users, Link2 } from "lucide-react";

type WizardStep = "welcome" | "select-user" | "assign-role" | "create-parent" | "link-child" | "complete";

export function AdminSetupWizard() {
  const [currentStep, setCurrentStep] = useState<WizardStep>("welcome");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState<"parent" | "child" | null>(null);
  const [parentName, setParentName] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [selectedParentId, setSelectedParentId] = useState<number | null>(null);
  const [childName, setChildName] = useState("");

  const { data: allUsers } = trpc.admin.listAllUsers.useQuery();
  const { data: parents } = trpc.parent.list.useQuery();
  const utils = trpc.useUtils();

  const assignRoleMutation = trpc.admin.assignRole.useMutation({
    onSuccess: () => {
      if (selectedRole === "parent") {
        setCurrentStep("create-parent");
      } else {
        setCurrentStep("link-child");
      }
      utils.admin.listAllUsers.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const createParentMutation = trpc.parent.create.useMutation({
    onSuccess: () => {
      toast.success("Parent profile created!");
      setCurrentStep("complete");
      utils.parent.list.invalidate();
      utils.admin.listAllUsers.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const linkChildMutation = trpc.admin.linkChildToParent.useMutation({
    onSuccess: () => {
      toast.success("Child linked to parent!");
      setCurrentStep("complete");
      utils.admin.listAllUsers.invalidate();
      utils.child.list.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleSelectUser = (user: any) => {
    setSelectedUser(user);
    setCurrentStep("assign-role");
  };

  const handleAssignRole = async () => {
    if (!selectedUser || !selectedRole) {
      toast.error("Please select a user and role");
      return;
    }
    assignRoleMutation.mutate({
      userId: selectedUser.id,
      status: selectedRole,
    });
  };

  const handleCreateParent = async () => {
    if (!parentName.trim()) {
      toast.error("Please enter parent name");
      return;
    }
    if (!selectedUser) {
      toast.error("User not selected");
      return;
    }
    createParentMutation.mutate({
      userId: selectedUser.id,
      name: parentName,
      email: parentEmail || undefined,
    });
  };

  const handleLinkChild = async () => {
    if (!selectedParentId) {
      toast.error("Please select a parent");
      return;
    }
    if (!childName.trim()) {
      toast.error("Please enter child name");
      return;
    }
    if (!selectedUser) {
      toast.error("User not selected");
      return;
    }
    linkChildMutation.mutate({
      userId: selectedUser.id,
      parentId: selectedParentId,
      childName: childName,
    });
  };

  const handleReset = () => {
    setCurrentStep("welcome");
    setSelectedUser(null);
    setSelectedRole(null);
    setParentName("");
    setParentEmail("");
    setSelectedParentId(null);
    setChildName("");
  };

  return (
    <div className="space-y-4">
      {/* Step Indicator */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
            currentStep !== "welcome" ? "bg-green-500 text-white" : "bg-primary text-black"
          }`}>
            1
          </div>
          <span className="text-sm font-semibold">Select User</span>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground" />
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
            ["assign-role", "create-parent", "link-child", "complete"].includes(currentStep) ? "bg-primary text-black" : "bg-gray-600 text-white"
          }`}>
            2
          </div>
          <span className="text-sm font-semibold">Assign Role</span>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground" />
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
            ["create-parent", "link-child", "complete"].includes(currentStep) ? "bg-primary text-black" : "bg-gray-600 text-white"
          }`}>
            3
          </div>
          <span className="text-sm font-semibold">Setup</span>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground" />
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
            currentStep === "complete" ? "bg-green-500 text-white" : "bg-gray-600 text-white"
          }`}>
            ✓
          </div>
          <span className="text-sm font-semibold">Complete</span>
        </div>
      </div>

      {/* Step: Welcome */}
      {currentStep === "welcome" && (
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              ADMIN SETUP WIZARD
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This wizard will help you set up new users as parents or children. Follow the steps below to link users to the system.
            </p>
            <div className="bg-blue-500/10 border border-blue-500/30 rounded p-3 space-y-2">
              <p className="text-sm font-semibold">📋 How it works:</p>
              <ol className="text-xs space-y-1 ml-4 list-decimal">
                <li>Select a new user from the list</li>
                <li>Assign them a role (Parent or Child)</li>
                <li>If Parent: Create parent profile with name</li>
                <li>If Child: Link to an existing parent</li>
                <li>Done! User can now use the system</li>
              </ol>
            </div>
            <Button onClick={() => setCurrentStep("select-user")} className="w-full pixel-button">
              START SETUP
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step: Select User */}
      {currentStep === "select-user" && (
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              STEP 1: SELECT USER
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Select a user that needs to be set up in the system:
            </p>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {allUsers?.filter((u: any) => u.status === "undefined").map((user: any) => (
                <Button
                  key={user.id}
                  variant="outline"
                  className="w-full justify-start text-left h-auto py-3 px-4"
                  onClick={() => handleSelectUser(user)}
                >
                  <div className="flex-1">
                    <div className="font-semibold">{user.name || "Unknown"}</div>
                    <div className="text-xs text-muted-foreground">{user.email || "No email"}</div>
                  </div>
                </Button>
              ))}
              {allUsers?.filter((u: any) => u.status === "undefined").length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No users waiting for setup
                </p>
              )}
            </div>
            <Button variant="outline" onClick={() => setCurrentStep("welcome")} className="w-full">
              BACK
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step: Assign Role */}
      {currentStep === "assign-role" && selectedUser && (
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              STEP 2: ASSIGN ROLE
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-500/10 border border-blue-500/30 rounded p-3">
              <p className="text-sm font-semibold">User: {selectedUser.name}</p>
              <p className="text-xs text-muted-foreground">{selectedUser.email}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Choose what role this user should have:
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={selectedRole === "parent" ? "default" : "outline"}
                onClick={() => setSelectedRole("parent")}
                className="h-auto py-4 flex flex-col items-center gap-2"
              >
                <span className="text-2xl">👨‍👩‍👧</span>
                <span className="text-sm font-semibold">PARENT</span>
                <span className="text-xs text-muted-foreground">Manages children</span>
              </Button>
              <Button
                variant={selectedRole === "child" ? "default" : "outline"}
                onClick={() => setSelectedRole("child")}
                className="h-auto py-4 flex flex-col items-center gap-2"
              >
                <span className="text-2xl">👧</span>
                <span className="text-sm font-semibold">CHILD</span>
                <span className="text-xs text-muted-foreground">Completes tasks</span>
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setCurrentStep("select-user")}
                className="flex-1"
              >
                BACK
              </Button>
              <Button
                onClick={handleAssignRole}
                disabled={!selectedRole || assignRoleMutation.isPending}
                className="flex-1 pixel-button"
              >
                {assignRoleMutation.isPending ? "ASSIGNING..." : "NEXT"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step: Create Parent Profile */}
      {currentStep === "create-parent" && selectedUser && selectedRole === "parent" && (
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              STEP 3: CREATE PARENT PROFILE
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-500/10 border border-green-500/30 rounded p-3">
              <p className="text-sm font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Role assigned: PARENT ✓
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              Now create a parent profile with the following information:
            </p>
            <div className="space-y-3">
              <div>
                <Label htmlFor="parent-name">Parent Name *</Label>
                <Input
                  id="parent-name"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="e.g., Лиза Клусковская"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="parent-email">Email (optional)</Label>
                <Input
                  id="parent-email"
                  type="email"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="parent@example.com"
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setCurrentStep("assign-role");
                  setSelectedRole(null);
                }}
                className="flex-1"
              >
                BACK
              </Button>
              <Button
                onClick={handleCreateParent}
                disabled={!parentName.trim() || createParentMutation.isPending}
                className="flex-1 pixel-button"
              >
                {createParentMutation.isPending ? "CREATING..." : "CREATE PROFILE"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step: Link Child */}
      {currentStep === "link-child" && selectedUser && selectedRole === "child" && (
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="w-5 h-5" />
              STEP 3: LINK TO PARENT
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-500/10 border border-green-500/30 rounded p-3">
              <p className="text-sm font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Role assigned: CHILD ✓
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              Select the parent and enter the child's name:
            </p>
            <div className="space-y-3">
              <div>
                <Label htmlFor="select-parent">Select Parent *</Label>
                <Select value={selectedParentId?.toString() || ""} onValueChange={(v) => setSelectedParentId(Number(v))}>
                  <SelectTrigger id="select-parent" className="mt-1">
                    <SelectValue placeholder="Choose a parent..." />
                  </SelectTrigger>
                  <SelectContent>
                    {parents?.map((parent: any) => (
                      <SelectItem key={parent.id} value={parent.id.toString()}>
                        {parent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="child-name">Child Name *</Label>
                <Input
                  id="child-name"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="e.g., Полина"
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setCurrentStep("assign-role");
                  setSelectedRole(null);
                }}
                className="flex-1"
              >
                BACK
              </Button>
              <Button
                onClick={handleLinkChild}
                disabled={!selectedParentId || !childName.trim() || linkChildMutation.isPending}
                className="flex-1 pixel-button"
              >
                {linkChildMutation.isPending ? "LINKING..." : "LINK CHILD"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step: Complete */}
      {currentStep === "complete" && (
        <Card className="pixel-border border-green-500/50 bg-green-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-400">
              <CheckCircle className="w-5 h-5" />
              SETUP COMPLETE ✓
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-500/20 border border-green-500/50 rounded p-4 space-y-2">
              <p className="text-sm font-semibold">✓ User successfully set up!</p>
              <p className="text-xs text-muted-foreground">
                {selectedRole === "parent"
                  ? `Parent "${parentName}" has been created and is ready to manage children.`
                  : `Child "${childName}" has been linked to the parent and can now complete tasks.`}
              </p>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/30 rounded p-3">
              <p className="text-xs font-semibold mb-2">📋 Next steps:</p>
              <ul className="text-xs space-y-1 ml-4 list-disc">
                {selectedRole === "parent" ? (
                  <>
                    <li>Parent can now log in and access their dashboard</li>
                    <li>Parent can add more children or create tasks</li>
                    <li>Parent receives notifications for child activities</li>
                  </>
                ) : (
                  <>
                    <li>Child can now log in and see assigned tasks</li>
                    <li>Child can complete tasks and earn coins</li>
                    <li>Child can claim rewards from the store</li>
                  </>
                )}
              </ul>
            </div>
            <Button onClick={handleReset} className="w-full pixel-button">
              SETUP ANOTHER USER
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
