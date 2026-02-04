import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function TasksManagement() {
  console.log('✅ TasksManagement LOADED');
  
  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">✓ TASKS MANAGEMENT</h2>
      
      <Card className="pixel-border">
        <CardHeader>
          <CardTitle className="text-lg">Tasks List</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Tasks management interface will be implemented here.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Component is now loading correctly!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
