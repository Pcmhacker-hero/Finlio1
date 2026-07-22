import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal, LogOut, TrendingUp, TrendingDown, Wallet, PieChart } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { InvestmentDialog } from "@/components/InvestmentDialog";

type Investment = Tables<"investments">;

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Finlio" },
      { name: "description", content: "Your portfolio summary and investment holdings." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Investment | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) navigate({ to: "/auth" });
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        navigate({ to: "/auth" });
        return;
      }
      setUserId(data.session.user.id);
      setUserEmail(data.session.user.email ?? "");
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const load = async () => {
    if (!userId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("investments")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setInvestments(data ?? []);
    setLoading(false);
  };

  useEffect(() => { if (userId) load(); }, [userId]);

  const summary = useMemo(() => {
    const totalInvested = investments.reduce((s, i) => s + Number(i.invested_amount), 0);
    const currentValue = investments.reduce((s, i) => s + Number(i.current_value), 0);
    const profit = currentValue - totalInvested;
    const profitPercentage = totalInvested > 0 ? (profit / totalInvested) * 100 : 0;
    return { totalInvested, currentValue, profit, profitPercentage };
  }, [investments]);

  const handleDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("investments").delete().eq("id", deleteId);
    if (error) toast.error(error.message);
    else {
      toast.success("Investment deleted");
      load();
    }
    setDeleteId(null);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const openAdd = () => { setEditing(null); setDialogOpen(true); };
  const openEdit = (inv: Investment) => { setEditing(inv); setDialogOpen(true); };

  if (!userId) return <div className="min-h-screen bg-background" />;

  const isPositive = summary.profit >= 0;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold">F</div>
            <span className="font-semibold tracking-tight">Finlio</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">{userEmail}</span>
            <Button variant="ghost" size="sm" onClick={signOut} className="gap-2">
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Portfolio</h1>
            <p className="mt-1 text-sm text-muted-foreground">A live view of your holdings and returns.</p>
          </div>
          <Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> Add investment</Button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard icon={<Wallet className="h-4 w-4" />} label="Total invested" value={formatCurrency(summary.totalInvested)} />
          <SummaryCard icon={<PieChart className="h-4 w-4" />} label="Current value" value={formatCurrency(summary.currentValue)} />
          <SummaryCard
            icon={isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            label="Profit / Loss"
            value={formatCurrency(summary.profit)}
            tone={isPositive ? "positive" : "negative"}
          />
          <SummaryCard
            icon={isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            label="Return"
            value={`${summary.profitPercentage.toFixed(2)}%`}
            tone={isPositive ? "positive" : "negative"}
          />
        </div>

        <Card className="mt-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium">Holdings</CardTitle>
            <span className="text-xs text-muted-foreground">{investments.length} {investments.length === 1 ? "item" : "items"}</span>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-sm text-muted-foreground">Loading holdings…</div>
            ) : investments.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                  <Wallet className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium">No investments yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">Add your first holding to see your portfolio come to life.</p>
                </div>
                <Button onClick={openAdd} className="mt-2 gap-2"><Plus className="h-4 w-4" /> Add investment</Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Invested</TableHead>
                    <TableHead className="text-right">Current</TableHead>
                    <TableHead className="text-right">P/L</TableHead>
                    <TableHead>Purchased</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {investments.map((inv) => {
                    const invested = Number(inv.invested_amount);
                    const current = Number(inv.current_value);
                    const pl = current - invested;
                    const pct = invested > 0 ? (pl / invested) * 100 : 0;
                    const pos = pl >= 0;
                    return (
                      <TableRow key={inv.id}>
                        <TableCell className="font-medium">{inv.investment_name}</TableCell>
                        <TableCell><Badge variant="secondary" className="font-normal">{inv.investment_type}</Badge></TableCell>
                        <TableCell className="text-right tabular-nums">{formatCurrency(invested)}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatCurrency(current)}</TableCell>
                        <TableCell className={`text-right tabular-nums ${pos ? "text-primary" : "text-destructive"}`}>
                          {formatCurrency(pl)} <span className="text-xs">({pct.toFixed(1)}%)</span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{formatDate(inv.purchase_date)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEdit(inv)}>Edit</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setDeleteId(inv.id)} className="text-destructive focus:text-destructive">Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      <InvestmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        investment={editing}
        userId={userId}
        onSaved={load}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this investment?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SummaryCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone?: "positive" | "negative" }) {
  const toneClass = tone === "positive" ? "text-primary" : tone === "negative" ? "text-destructive" : "text-foreground";
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
          {icon}
        </div>
        <div className={`mt-3 text-2xl font-semibold tabular-nums ${toneClass}`}>{value}</div>
      </CardContent>
    </Card>
  );
}