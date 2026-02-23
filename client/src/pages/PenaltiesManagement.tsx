import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2, Edit, AlertTriangle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export function PenaltiesManagement() {
  const { data: penalties = [] } = trpc.penalty.list.useQuery();
  const utils = trpc.useUtils();
  const [addPenaltyOpen, setAddPenaltyOpen] = useState(false);
  const [editPenaltyOpen, setEditPenaltyOpen] = useState(false);
  const [editingPenalty, setEditingPenalty] = useState<any>(null);
  const [applyPenaltyOpen, setApplyPenaltyOpen] = useState(false);
  const [selectedPenalty, setSelectedPenalty] = useState<any>(null);

  const deleteMutation = trpc.penalty.delete.useMutation({
    onSuccess: () => {
      utils.penalty.list.invalidate();
      toast.success("Penalty deleted");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete penalty");
    },
  });

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this penalty?")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleEdit = (penalty: any) => {
    setEditingPenalty(penalty);
    setEditPenaltyOpen(true);
  };

  const handleApplyPenalty = (penalty: any) => {
    setSelectedPenalty(penalty);
    setApplyPenaltyOpen(true);
  };

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl md:text-3xl font-bold pixel-text text-red-400 mb-4">⚠️ PENALTIES</h1>
      
      <Dialog open={addPenaltyOpen} onOpenChange={setAddPenaltyOpen}>
        <DialogTrigger asChild>
          <Button className="pixel-button w-full md:w-auto text-xs md:text-base py-2 md:py-2.5 mb-6">
            <Plus className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
            ADD PENALTY
          </Button>
        </DialogTrigger>
        <DialogContent className="pixel-border">
          <DialogHeader>
            <DialogTitle>Create New Penalty</DialogTitle>
          </DialogHeader>
          <PenaltyForm isOpen={addPenaltyOpen} onOpenChange={setAddPenaltyOpen} editingPenalty={null} onSuccess={() => {
            utils.penalty.list.invalidate();
            setAddPenaltyOpen(false);
          }} />
        </DialogContent>
      </Dialog>

      {/* Penalties Grid - Mobile optimized */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {penalties.map((penalty: any) => (
          <div
            key={penalty.id}
            className="pixel-border bg-slate-800/50 p-4 hover:bg-slate-800/70 transition-colors"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{penalty.emoji}</span>
                <h3 className="font-bold text-white text-sm md:text-base">{penalty.name}</h3>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(penalty)}
                  className="p-1 h-7 w-7"
                >
                  <Edit className="w-3 h-3" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(penalty.id)}
                  className="p-1 h-7 w-7 text-red-400 hover:text-red-300"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>

            {penalty.description && (
              <p className="text-gray-400 text-xs md:text-sm mb-3">{penalty.description}</p>
            )}

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1 text-red-400 font-bold">
                <span className="text-lg md:text-xl">🪙</span>
                <span className="text-sm md:text-base">-{penalty.coinCost}</span>
              </div>
              {penalty.isVariable && (
                <span className="text-xs text-yellow-400 pixel-text">VARIABLE</span>
              )}
            </div>
            <Button
              className="w-full pixel-button bg-red-600 hover:bg-red-700 text-xs md:text-sm"
              onClick={() => handleApplyPenalty(penalty)}
            >
              ⚡ APPLY PENALTY
            </Button>
          </div>
        ))}

        {penalties.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="pixel-text">No penalties created yet</p>
            <p className="text-sm mt-2">Click "ADD PENALTY" to create your first penalty</p>
          </div>
        )}
      </div>

      {/* Edit Penalty Dialog */}
      <Dialog open={editPenaltyOpen} onOpenChange={setEditPenaltyOpen}>
        <DialogContent className="pixel-border">
          <DialogHeader>
            <DialogTitle>Edit Penalty</DialogTitle>
          </DialogHeader>
          {editingPenalty && (
            <PenaltyForm
              isOpen={editPenaltyOpen}
              onOpenChange={setEditPenaltyOpen}
              editingPenalty={editingPenalty}
              onSuccess={() => {
                utils.penalty.list.invalidate();
                setEditPenaltyOpen(false);
                setEditingPenalty(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Apply Penalty Dialog */}
      <Dialog open={applyPenaltyOpen} onOpenChange={setApplyPenaltyOpen}>
        <DialogContent className="pixel-border">
          <DialogHeader>
            <DialogTitle>⚡ Apply Penalty</DialogTitle>
          </DialogHeader>
          {selectedPenalty && (
            <ApplyPenaltyForm
              penalty={selectedPenalty}
              isOpen={applyPenaltyOpen}
              onOpenChange={setApplyPenaltyOpen}
              onSuccess={() => {
                utils.penalty.list.invalidate();
                setApplyPenaltyOpen(false);
                setSelectedPenalty(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Penalty Form Component
function PenaltyForm({ editingPenalty, isOpen, onOpenChange, onSuccess }: { editingPenalty: any; isOpen: boolean; onOpenChange: (open: boolean) => void; onSuccess?: () => void }) {
  const createMutation = trpc.penalty.create.useMutation({
    onSuccess: () => {
      toast.success("Penalty created");
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create penalty");
    },
  });

  const updateMutation = trpc.penalty.update.useMutation({
    onSuccess: () => {
      toast.success("Penalty updated");
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update penalty");
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const data = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      coinCost: parseInt(formData.get("coinCost") as string) || 0,
      emoji: formData.get("emoji") as string || "⚠️",
      isVariable: formData.get("isVariable") === "on",
    };

    if (editingPenalty) {
      updateMutation.mutate({ id: editingPenalty.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Emoji */}
        <div>
          <Label htmlFor="emoji" className="text-purple-300 font-semibold">
            Emoji
          </Label>
          <Input
            id="emoji"
            name="emoji"
            className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500"
            placeholder="⚠️"
            defaultValue={editingPenalty?.emoji || "⚠️"}
            maxLength={2}
          />
        </div>

        {/* Name */}
        <div>
          <Label htmlFor="name" className="text-purple-300 font-semibold">
            Penalty Name *
          </Label>
          <Input
            id="name"
            name="name"
            required
            className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500"
            placeholder="Late for school"
            defaultValue={editingPenalty?.name || ""}
          />
        </div>

        {/* Description */}
        <div>
          <Label htmlFor="description" className="text-purple-300 font-semibold">
            Description
          </Label>
          <Textarea
            id="description"
            name="description"
            className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500 h-20"
            placeholder="Describe the penalty..."
            defaultValue={editingPenalty?.description || ""}
          />
        </div>

        {/* Coin Cost */}
        <div>
          <Label htmlFor="coinCost" className="text-purple-300 font-semibold">
            Coin Cost *
          </Label>
          <Input
            id="coinCost"
            name="coinCost"
            type="number"
            required
            min="1"
            className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500"
            placeholder="10"
            defaultValue={editingPenalty?.coinCost || ""}
          />
        </div>

        {/* Variable Cost Checkbox */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isVariable"
            name="isVariable"
            defaultChecked={editingPenalty?.isVariable || false}
            className="w-4 h-4 cursor-pointer accent-purple-500"
          />
          <Label htmlFor="isVariable" className="cursor-pointer text-purple-300 font-semibold">
            📊 Variable Cost (can be adjusted when applying)
          </Label>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-2 pt-4">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm md:text-base px-2 sm:px-4"
          >
            {isSubmitting ? (editingPenalty ? "Updating..." : "Creating...") : (editingPenalty ? "UPDATE" : "CREATE")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1 border-purple-500/30 text-purple-300 hover:bg-purple-900/20 text-xs sm:text-sm md:text-base px-2 sm:px-4"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

// Apply Penalty Form Component
function ApplyPenaltyForm({ penalty, isOpen, onOpenChange, onSuccess }: { penalty: any; isOpen: boolean; onOpenChange: (open: boolean) => void; onSuccess?: () => void }) {
  const { data: children = [] } = trpc.child.list.useQuery();
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [coinAmount, setCoinAmount] = useState(penalty.coinCost);
  const [comment, setComment] = useState("");

  const issueMutation = trpc.penalty.issuePenalty.useMutation({
    onSuccess: () => {
      toast.success("Penalty applied successfully");
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to apply penalty");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChildId) {
      toast.error("Please select a child");
      return;
    }
    issueMutation.mutate({
      penaltyId: penalty.id,
      childId: selectedChildId,
      coinAmount,
      comment: comment || undefined,
    });
  };

  // Reset form when dialog opens
  useEffect(() => {
    if (isOpen) {
      setSelectedChildId(null);
      setCoinAmount(penalty.coinCost);
      setComment("");
    }
  }, [isOpen, penalty.coinCost]);

  return (
    <div className="space-y-4">
      <div className="p-4 bg-red-900/20 border border-red-500/30 rounded pixel-border">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl">{penalty.emoji}</span>
          <h3 className="font-bold text-white">{penalty.name}</h3>
        </div>
        {penalty.description && (
          <p className="text-sm text-gray-400">{penalty.description}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Child Selection */}
        <div>
          <Label htmlFor="child" className="text-purple-300 font-semibold">
            Select Child *
          </Label>
          <select
            id="child"
            value={selectedChildId || ""}
            onChange={(e) => setSelectedChildId(Number(e.target.value))}
            required
            className="mt-2 w-full bg-slate-800/50 border border-purple-500/30 text-white rounded p-2"
          >
            <option value="">Choose a child...</option>
            {children.map((child: any) => (
              <option key={child.id} value={child.id}>
                {child.name} (🪙 {child.coinBalance || 0} coins)
              </option>
            ))}
          </select>
        </div>

        {/* Coin Amount */}
        <div>
          <Label htmlFor="coinAmount" className="text-purple-300 font-semibold">
            Coin Deduction *
          </Label>
          <Input
            id="coinAmount"
            type="number"
            min="1"
            value={coinAmount}
            onChange={(e) => setCoinAmount(Number(e.target.value))}
            required
            className="mt-2 bg-slate-800/50 border-purple-500/30 text-white"
            disabled={!penalty.isVariable}
          />
          {!penalty.isVariable && (
            <p className="text-xs text-gray-400 mt-1">Fixed cost - cannot be adjusted</p>
          )}
          {penalty.isVariable && (
            <p className="text-xs text-yellow-400 mt-1">Variable cost - you can adjust the amount</p>
          )}
        </div>

        {/* Comment */}
        <div>
          <Label htmlFor="comment" className="text-purple-300 font-semibold">
            Comment (optional)
          </Label>
          <Textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500 h-20"
            placeholder="Add a note about this penalty..."
          />
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-2 pt-4">
          <Button
            type="submit"
            disabled={issueMutation.isPending}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm md:text-base px-2 sm:px-4"
          >
            {issueMutation.isPending ? "Applying..." : "⚡ APPLY"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1 border-purple-500/30 text-purple-300 hover:bg-purple-900/20 text-xs sm:text-sm md:text-base px-2 sm:px-4"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
