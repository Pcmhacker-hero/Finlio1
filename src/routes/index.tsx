import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowRight, LineChart, ShieldCheck, Wallet } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Finlio — Track your investment portfolio" },
      { name: "description", content: "A minimal, professional portfolio tracker. Add investments, monitor returns, and see your net worth grow." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard" });
      else setChecking(false);
    });
  }, [navigate]);

  if (checking) return <div className="min-h-screen bg-background" />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold">F</div>
            <span className="font-semibold tracking-tight">Finlio</span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/auth"><Button variant="ghost" size="sm">Sign in</Button></Link>
            <Link to="/auth" search={{ mode: "signup" } as never}><Button size="sm">Get started</Button></Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <section className="py-24 md:py-32">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Portfolio tracking, simplified
            </div>
            <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">
              Every investment.<br />
              <span className="text-muted-foreground">One clean dashboard.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Finlio helps you track mutual funds, stocks, and other holdings in a single, private ledger — with a clear view of returns and portfolio value.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/auth" search={{ mode: "signup" } as never}>
                <Button size="lg" className="gap-2">Create free account <ArrowRight className="h-4 w-4" /></Button>
              </Link>
              <Link to="/auth"><Button size="lg" variant="outline">I have an account</Button></Link>
            </div>
          </div>
        </section>

        <section className="grid gap-6 border-t border-border py-16 md:grid-cols-3">
          {[
            { icon: Wallet, title: "Log every holding", body: "Record mutual funds, equity, crypto, or anything else with amount and date." },
            { icon: LineChart, title: "Live P&L view", body: "See invested vs. current value and profit percentage at a glance." },
            { icon: ShieldCheck, title: "Private by default", body: "Your data is scoped to your account with row-level security." },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-lg border border-border p-6">
              <Icon className="h-5 w-5 text-primary" />
              <h3 className="mt-4 font-medium">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-6xl px-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Finlio. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
