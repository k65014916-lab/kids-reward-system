import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Coins, TrendingUp, Send, Minus } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function CoinsManagement() {
  const { data: children } = trpc.child.list.useQuery();
  const utils = trpc.useUtils();
  
  // Add coins form state
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [coinsAmount, setCoinsAmount] = useState("");
  
  // Deduct coins form state
  const [deductChildId, setDeductChildId] = useState<number | null>(null);
  const [deductAmount, setDeductAmount] = useState("");
  const [deductComment, setDeductComment] = useState("");

  const sendCoinsMutation = trpc.child.update.useMutation({
    onSuccess: () => {
      toast.success("Coins sent successfully!");
      setCoinsAmount("");
      setSelectedChildId(null);
      utils.child.list.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const deductCoinsMutation = trpc.parent.deductCoins.useMutation({
    onSuccess: () => {
      toast.success("Coins deducted successfully!");
      setDeductAmount("");
      setDeductComment("");
      setDeductChildId(null);
      utils.child.list.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleSendCoins = () => {
    if (!selectedChildId || !coinsAmount) {
      toast.error("Please select a child and enter coins amount");
      return;
    }

    sendCoinsMutation.mutate({
      id: selectedChildId,
      coinBalance: (children?.find(c => c.id === selectedChildId)?.coinBalance || 0) + parseInt(coinsAmount),
    });
  };

  const handleDeductCoins = () => {
    if (!deductChildId || !deductAmount || !deductComment.trim()) {
      toast.error("Please select a child, enter amount, and add a comment");
      return;
    }

    deductCoinsMutation.mutate({
      childId: deductChildId,
      amount: parseInt(deductAmount),
      comment: deductComment.trim(),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2 mb-4">
          <Coins className="w-6 h-6" />
          💰 COINS MANAGEMENT
        </h2>
        <p className="text-muted-foreground">Manage coins for your children</p>
      </div>

      {/* Add Coins Card */}
      <Card className="pixel-border">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Send className="w-4 h-4" />
            Send Coins
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Select Child</Label>
            <select
              value={selectedChildId || ""}
              onChange={(e) => setSelectedChildId(parseInt(e.target.value) || null)}
              className="w-full px-3 py-2 border border-border rounded bg-background text-foreground"
            >
              <option value="">Choose a child...</option>
              {children?.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.name} - {child.coinBalance} coins
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Coins Amount</Label>
            <Input
              type="number"
              min="1"
              value={coinsAmount}
              onChange={(e) => setCoinsAmount(e.target.value)}
              placeholder="Enter amount"
            />
          </div>

          <Button
            onClick={handleSendCoins}
            disabled={sendCoinsMutation.isPending}
            className="w-full"
          >
            <Send className="w-4 h-4 mr-2" />
            {sendCoinsMutation.isPending ? "Sending..." : "Send Coins"}
          </Button>
        </CardContent>
      </Card>

      {/* Deduct Coins Card */}
      <Card className="pixel-border border-red-500/30 bg-red-500/5">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Minus className="w-4 h-4 text-red-500" />
            Deduct Coins
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-2">Deduct coins as a penalty or correction</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Select Child</Label>
            <select
              value={deductChildId || ""}
              onChange={(e) => setDeductChildId(parseInt(e.target.value) || null)}
              className="w-full px-3 py-2 border border-border rounded bg-background text-foreground"
            >
              <option value="">Choose a child...</option>
              {children?.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.name} - {child.coinBalance} coins
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Coins Amount</Label>
            <Input
              type="number"
              min="1"
              value={deductAmount}
              onChange={(e) => setDeductAmount(e.target.value)}
              placeholder="Enter amount to deduct"
            />
          </div>

          <div className="space-y-2">
            <Label>Reason/Comment *</Label>
            <Textarea
              value={deductComment}
              onChange={(e) => setDeductComment(e.target.value)}
              placeholder="Why are you deducting these coins? (required)"
              className="min-h-20"
            />
            <p className="text-xs text-muted-foreground">This comment will appear in the activity log</p>
          </div>

          <Button
            onClick={handleDeductCoins}
            disabled={deductCoinsMutation.isPending}
            variant="destructive"
            className="w-full"
          >
            <Minus className="w-4 h-4 mr-2" />
            {deductCoinsMutation.isPending ? "Deducting..." : "Deduct Coins"}
          </Button>
        </CardContent>
      </Card>

      {/* Children Coins Summary */}
      <Card className="pixel-border">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Children Coins
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {children?.map((child) => (
              <div key={child.id} className="flex justify-between items-center p-2 bg-background rounded border border-border">
                <span className="font-medium">{child.name}</span>
                <span className="text-yellow-500 font-bold">{child.coinBalance} 🪙</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
