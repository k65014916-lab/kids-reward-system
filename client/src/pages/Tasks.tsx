import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Coins, ListTodo, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function Tasks() {
  const utils = trpc.useUtils();
  const { data: tasks, isLoading } = trpc.task.list.useQuery();
  const { data: childrenList } = trpc.child.list.useQuery();
  const firstChild = childrenList?.[0];

  const selectMutation = trpc.task.select.useMutation({
    onSuccess: () => {
      toast.success("Task selected! Start working on it.");
      utils.task.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const completeMutation = trpc.task.complete.useMutation({
    onSuccess: () => {
      toast.success("Task marked as completed! Waiting for parent verification.");
      utils.task.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSelect = (taskId: number) => {
    if (!firstChild) return;
    selectMutation.mutate({ taskId, childId: firstChild.id });
  };

  const handleComplete = (taskId: number) => {
    if (!firstChild) return;
    completeMutation.mutate({ taskId, childId: firstChild.id });
  };

  const availableTasks = tasks?.filter(t => t.status === "available") || [];
  const selectedTasks = tasks?.filter(t => t.status === "selected" && t.childId === firstChild?.id) || [];
  const completedTasks = tasks?.filter(t => t.status === "completed" && t.childId === firstChild?.id) || [];
  const verifiedTasks = tasks?.filter(t => t.status === "verified" && t.childId === firstChild?.id) || [];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      available: { label: "Available", variant: "default" },
      selected: { label: "In Progress", variant: "secondary" },
      completed: { label: "Completed", variant: "outline" },
      verified: { label: "Verified", variant: "default" },
      failed: { label: "Failed", variant: "destructive" },
    };
    const config = variants[status] || variants.available;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    return type === "mandatory" ? (
      <Badge variant="destructive" className="text-xs">Mandatory</Badge>
    ) : (
      <Badge variant="outline" className="text-xs">Parent Task</Badge>
    );
  };

  const TaskCard = ({ task, showActions }: { task: any; showActions?: boolean }) => (
    <Card key={task.id} className="pixel-border card-hover bg-card/50">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-primary text-sm">{task.title}</CardTitle>
          {getTypeBadge(task.type)}
        </div>
        <div className="flex items-center gap-2 mt-2">
          {getStatusBadge(task.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {task.description && (
          <p className="text-xs text-muted-foreground">{task.description}</p>
        )}
        <div className="flex items-center justify-between pt-2 border-t-2 border-border">
          <span className="text-xs text-muted-foreground">REWARD:</span>
          <div className="flex items-center gap-1 coin-display">
            <Coins className="w-4 h-4" />
            {task.coinReward}
          </div>
        </div>
        {task.deadline && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            Deadline: {format(new Date(task.deadline), "PPp")}
          </div>
        )}
      </CardContent>
      {showActions && (
        <CardFooter>
          {task.status === "available" && (
            <Button
              variant="default"
              className="w-full"
              onClick={() => handleSelect(task.id)}
              disabled={selectMutation.isPending || !firstChild}
            >
              Select Task
            </Button>
          )}
          {task.status === "selected" && (
            <Button
              variant="default"
              className="w-full"
              onClick={() => handleComplete(task.id)}
              disabled={completeMutation.isPending || !firstChild}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Mark Complete
            </Button>
          )}
          {task.status === "completed" && (
            <Button variant="outline" className="w-full" disabled>
              <Clock className="w-4 h-4 mr-2" />
              Waiting for Verification
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );

  if (isLoading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">LOADING TASKS...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl text-primary">
            <ListTodo className="inline w-8 h-8 mr-2" />
            MISSIONS
          </h1>
          <p className="text-muted-foreground">
            Complete tasks to earn coins and unlock rewards!
          </p>
        </div>

        {/* Available Tasks */}
        <section className="space-y-4">
          <h2 className="text-xl text-secondary flex items-center gap-2">
            <ListTodo className="w-5 h-5" />
            Available Tasks ({availableTasks.length})
          </h2>
          {availableTasks.length === 0 ? (
            <Card className="pixel-border text-center py-8">
              <CardContent>
                <AlertCircle className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground">No available tasks right now.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableTasks.map(task => (
                <TaskCard key={task.id} task={task} showActions />
              ))}
            </div>
          )}
        </section>

        {/* In Progress Tasks */}
        {selectedTasks.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl text-accent flex items-center gap-2">
              <Clock className="w-5 h-5" />
              In Progress ({selectedTasks.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedTasks.map(task => (
                <TaskCard key={task.id} task={task} showActions />
              ))}
            </div>
          </section>
        )}

        {/* Completed Tasks (Waiting Verification) */}
        {completedTasks.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl text-[oklch(0.75_0.20_60)] flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Waiting Verification ({completedTasks.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {completedTasks.map(task => (
                <TaskCard key={task.id} task={task} showActions />
              ))}
            </div>
          </section>
        )}

        {/* Verified Tasks */}
        {verifiedTasks.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl text-primary flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Verified ({verifiedTasks.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {verifiedTasks.slice(0, 6).map(task => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}
