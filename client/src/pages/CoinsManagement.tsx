import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Coins, TrendingUp, Send } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CoinsManagement() {
  const { data: children } = trpc.child.list.useQuery();
  const utils = trpc.useUtils();
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [coinsAmount, setCoinsAmount] = useState("");

  const sendCoinsMutation = trpc.child.update.useMutation({
    onSuccess: () => {
      toast.success("Coins sent successfully!");
      setCoinsAmount("");
      setSelectedChildId(null);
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2 mb-4">
          <Coins className="w-6 h-6" />
          💰 COINS MANAGEMENT
        </h2>
        <p className="text-muted-foreground">Send coins to your children</p>
      </div>

      <Card className="pixel-border">
        <CardHeader>
          <CardTitle className="text-sm">Send Coins</CardTitle>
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
