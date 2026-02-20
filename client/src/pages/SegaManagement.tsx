import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Edit, Upload } from "lucide-react";
import { toast } from "sonner";

export default function SegaManagement() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingRom, setEditingRom] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    romUrl: "",
    coverImageUrl: "",
  });

  const utils = trpc.useUtils();
  const { data: roms, isLoading } = trpc.sega.listRoms.useQuery();

  const createMutation = trpc.sega.createRom.useMutation({
    onSuccess: () => {
      utils.sega.listRoms.invalidate();
      setIsCreateDialogOpen(false);
      resetForm();
      toast.success("ROM added successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.sega.updateRom.useMutation({
    onSuccess: () => {
      utils.sega.listRoms.invalidate();
      setEditingRom(null);
      resetForm();
      toast.success("ROM updated successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.sega.deleteRom.useMutation({
    onSuccess: () => {
      utils.sega.listRoms.invalidate();
      toast.success("ROM deleted successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      romUrl: "",
      coverImageUrl: "",
    });
  };

  const handleCreate = () => {
    if (!formData.title || !formData.romUrl) {
      toast.error("Title and ROM URL are required");
      return;
    }
    createMutation.mutate(formData);
  };

  const handleUpdate = () => {
    if (!editingRom) return;
    updateMutation.mutate({
      id: editingRom.id,
      ...formData,
    });
  };

  const handleEdit = (rom: any) => {
    setEditingRom(rom);
    setFormData({
      title: rom.title,
      description: rom.description || "",
      romUrl: rom.romUrl,
      coverImageUrl: rom.coverImageUrl || "",
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this ROM?")) {
      deleteMutation.mutate({ id });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin text-4xl">🎮</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-xl md:text-2xl font-bold text-primary pixel-font">
          🎮 SEGA GAME LIBRARY
        </h2>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold pixel-border w-full md:w-auto"
        >
          <Plus className="w-4 h-4 mr-2" />
          ADD ROM
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roms?.map((rom) => (
          <Card key={rom.id} className="pixel-border bg-gradient-to-br from-blue-900/20 to-purple-900/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                <span className="truncate">{rom.title}</span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEdit(rom)}
                    className="h-8 w-8 p-0"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(rom.id)}
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {rom.coverImageUrl && (
                <img
                  src={rom.coverImageUrl}
                  alt={rom.title}
                  className="w-full h-32 object-cover rounded pixel-border"
                />
              )}
              {rom.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {rom.description}
                </p>
              )}
              <div className="text-xs text-muted-foreground">
                Status: {rom.isActive ? "✅ Active" : "❌ Inactive"}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {roms?.length === 0 && (
        <Card className="pixel-border">
          <CardContent className="py-12 text-center">
            <div className="text-6xl mb-4">🎮</div>
            <h3 className="text-xl font-bold mb-2">No ROMs yet</h3>
            <p className="text-muted-foreground mb-4">
              Add your first SEGA Genesis ROM to get started
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              ADD ROM
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateDialogOpen || !!editingRom} onOpenChange={(open) => {
        if (!open) {
          setIsCreateDialogOpen(false);
          setEditingRom(null);
          resetForm();
        }
      }}>
        <DialogContent className="pixel-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingRom ? "EDIT ROM" : "ADD NEW ROM"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Game Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Sonic the Hedgehog"
                className="pixel-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Game description..."
                className="pixel-border"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="romUrl">ROM File URL *</Label>
              <Input
                id="romUrl"
                value={formData.romUrl}
                onChange={(e) => setFormData({ ...formData, romUrl: e.target.value })}
                placeholder="https://..."
                className="pixel-border"
              />
              <p className="text-xs text-muted-foreground">
                Upload ROM file to S3 first, then paste URL here
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="coverImage">Cover Image URL</Label>
              <Input
                id="coverImage"
                value={formData.coverImageUrl}
                onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
                placeholder="https://..."
                className="pixel-border"
              />
            </div>
          </div>

          <DialogFooter className="flex flex-col md:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateDialogOpen(false);
                setEditingRom(null);
                resetForm();
              }}
              className="pixel-border w-full md:w-auto"
            >
              CANCEL
            </Button>
            <Button
              onClick={editingRom ? handleUpdate : handleCreate}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold pixel-border w-full md:w-auto"
            >
              {editingRom ? "UPDATE" : "CREATE"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
