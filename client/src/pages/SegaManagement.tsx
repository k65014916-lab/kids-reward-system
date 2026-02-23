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
  const [isUploadingRom, setIsUploadingRom] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);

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

  const uploadRomMutation = trpc.sega.uploadRomFile.useMutation({
    onSuccess: (data) => {
      setFormData(prev => ({ ...prev, romUrl: data.url }));
      setIsUploadingRom(false);
      toast.success("ROM file uploaded!");
    },
    onError: (error) => {
      toast.error(error.message);
      setIsUploadingRom(false);
    },
  });

  const uploadCoverMutation = trpc.sega.uploadCoverImage.useMutation({
    onSuccess: (data) => {
      setFormData(prev => ({ ...prev, coverImageUrl: data.url }));
      setIsUploadingCover(false);
      toast.success("Cover image uploaded!");
    },
    onError: (error) => {
      toast.error(error.message);
      setIsUploadingCover(false);
    },
  });

  const handleRomFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 10MB for ROM files)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("ROM file too large (max 10MB)");
      return;
    }

    setIsUploadingRom(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      uploadRomMutation.mutate({
        fileName: file.name,
        fileData: base64,
        fileType: file.type || 'application/octet-stream',
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 2MB for images)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image too large (max 2MB)");
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast.error("Please select an image file");
      return;
    }

    setIsUploadingCover(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      uploadCoverMutation.mutate({
        fileName: file.name,
        fileData: base64,
        fileType: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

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
              <Label htmlFor="romFile">ROM File *</Label>
              <div className="flex gap-2">
                <Input
                  id="romFile"
                  type="file"
                  accept=".bin,.md,.smd,.gen"
                  onChange={handleRomFileChange}
                  className="pixel-border flex-1"
                  disabled={isUploadingRom}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploadingRom}
                  className="pixel-border"
                >
                  {isUploadingRom ? "Uploading..." : "Choose File"}
                </Button>
              </div>
              {formData.romUrl && (
                <p className="text-xs text-green-500">✓ File uploaded</p>
              )}
              <p className="text-xs text-muted-foreground">
                Max 10MB. Supported: .bin, .md, .smd, .gen
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="coverImage">Cover Image (Optional)</Label>
              <div className="flex gap-2">
                <Input
                  id="coverImage"
                  type="file"
                  accept="image/*"
                  onChange={handleCoverFileChange}
                  className="pixel-border flex-1"
                  disabled={isUploadingCover}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploadingCover}
                  className="pixel-border"
                >
                  {isUploadingCover ? "Uploading..." : "Choose Image"}
                </Button>
              </div>
              {formData.coverImageUrl && (
                <div className="space-y-2">
                  <p className="text-xs text-green-500">✓ Image uploaded</p>
                  <img
                    src={formData.coverImageUrl}
                    alt="Cover preview"
                    className="w-full h-32 object-cover rounded pixel-border"
                  />
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Max 2MB. PNG, JPG, GIF supported
              </p>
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
