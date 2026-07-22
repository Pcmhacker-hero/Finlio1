import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addInvestment, updateInvestment, type Investment } from "@/lib/investments";
import { toast } from "sonner";

const TYPES = ["Mutual Fund", "Stock", "ETF", "Bond", "Crypto", "Real Estate", "Gold", "Other"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  investment: Investment | null;
  userId: string;
  onSaved: () => void;
}

export function InvestmentDialog({ open, onOpenChange, investment, userId, onSaved }: Props) {
  const isEdit = !!investment;
  const [name, setName] = useState("");
  const [type, setType] = useState("Mutual Fund");
  const [invested, setInvested] = useState("");
  const [current, setCurrent] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(investment?.investment_name ?? "");
      setType(investment?.investment_type ?? "Mutual Fund");
      setInvested(investment ? String(investment.invested_amount) : "");
      setCurrent(investment ? String(investment.current_value) : "");
      setPurchaseDate(investment?.purchase_date ?? new Date().toISOString().slice(0, 10));
    }
  }, [open, investment]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        investment_name: name.trim(),
        investment_type: type,
        invested_amount: Number(invested),
        current_value: Number(current),
        purchase_date: purchaseDate,
      };

      if (isEdit && investment) {
        await updateInvestment(userId, investment.id, payload);
        toast.success("Investment updated");
      } else {
        await addInvestment(userId, payload);
        toast.success("Investment added");
      }

      onSaved();
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit investment" : "Add investment"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the details of this holding." : "Record a new holding in your portfolio."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="HDFC Flexi Cap Fund" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger id="type"><SelectValue /></SelectTrigger>
              <SelectContent>
                {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="invested">Invested</Label>
              <Input id="invested" type="number" step="0.01" min="0" value={invested} onChange={(e) => setInvested(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="current">Current value</Label>
              <Input id="current" type="number" step="0.01" min="0" value={current} onChange={(e) => setCurrent(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Purchase date</Label>
            <Input id="date" type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} required />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : isEdit ? "Save changes" : "Add investment"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}