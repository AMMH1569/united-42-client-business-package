import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useTransition } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { getExchangeRateHistory, createExchangeRate } from "@/lib/exchange-rates.functions";
import { formatMMK } from "@/lib/commerce.server";
import {
  TrendingUp,
  History,
  Plus,
  Save,
  ArrowLeft,
  Calendar,
  User,
  CheckCircle2,
  Clock,
  ChevronLeft,
  Loader2,
  DollarSign,
} from "lucide-react";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type ExchangeRateRow = Database["public"]["Tables"]["exchange_rates"]["Row"];
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type ExchangeRateEntry = Pick<ExchangeRateRow, "id" | "rate" | "updated_at"> & {
  profiles: Pick<ProfileRow, "full_name"> | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isExchangeRateEntry(value: unknown): value is ExchangeRateEntry {
  if (!isRecord(value)) return false;
  const profile = value["profiles"];
  return (
    typeof value["id"] === "string" &&
    typeof value["rate"] === "number" &&
    typeof value["updated_at"] === "string" &&
    (profile === null ||
      (isRecord(profile) &&
        (typeof profile["full_name"] === "string" || profile["full_name"] === null)))
  );
}

async function fetchExchangeRateHistory(): Promise<ExchangeRateEntry[]> {
  const result: unknown = await getExchangeRateHistory();
  return Array.isArray(result) ? result.filter(isExchangeRateEntry) : [];
}

export const Route = createFileRoute("/_authenticated/admin/exchange-rates")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["exchangeRateHistory"],
      queryFn: fetchExchangeRateHistory,
    });
  },
  head: () => ({
    meta: [
      { title: "Exchange Rate Management | Admin | UNITED 42" },
      {
        name: "description",
        content: "Manage USD to MMK exchange rates for UNITED 42 e-commerce platform.",
      },
    ],
  }),
  component: ExchangeRateAdmin,
});

function ExchangeRateAdmin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isPending, startTransition] = useTransition();
  const [newRate, setNewRate] = useState<string>("");

  const { data: history } = useSuspenseQuery({
    queryKey: ["exchangeRateHistory"],
    queryFn: fetchExchangeRateHistory,
  });

  const currentRate = history[0];

  const handleCreateRate = () => {
    const rateValue = parseFloat(newRate);
    if (isNaN(rateValue) || rateValue <= 0) {
      toast.error("Please enter a valid positive rate");
      return;
    }

    startTransition(async () => {
      try {
        await createExchangeRate({ data: { rate: rateValue } });
        toast.success("Exchange rate updated successfully");
        setNewRate("");
        queryClient.invalidateQueries({ queryKey: ["exchangeRateHistory"] });
        queryClient.invalidateQueries({ queryKey: ["exchangeRate"] });
      } catch (e: unknown) {
        toast.error(e instanceof Error ? e.message : "Failed to update rate");
      }
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="mb-12 flex items-center justify-between">
          <div className="space-y-1">
            <button
              onClick={() => window.history.back()}
              className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-accent transition-colors mb-4"
            >
              <ChevronLeft className="h-4 w-4" /> Back to Dashboard
            </button>
            <h1 className="text-5xl font-serif">Exchange Rates</h1>
            <p className="text-muted-foreground">
              Manage the active USD to MMK conversion rate for all transactions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {/* Current Rate Card */}
          <div className="lg:col-span-1">
            <div className="h-full rounded-2xl border border-accent/20 bg-accent/5 p-8 backdrop-blur-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <TrendingUp className="h-24 w-24" />
              </div>

              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-accent mb-4">
                Active Rate
              </span>
              <div className="space-y-1 mb-8">
                <div className="flex items-baseline gap-2">
                  <span className="text-muted-foreground font-serif">1 USD =</span>
                  <span className="text-4xl font-serif font-bold text-accent">
                    {currentRate ? formatMMK(currentRate.rate) : "---"}
                  </span>
                </div>
                <span className="text-2xl font-serif text-muted-foreground">MMK</span>
              </div>

              {currentRate && (
                <div className="space-y-3 text-sm text-muted-foreground border-t border-accent/10 pt-6">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-accent/60" />
                    <span>
                      Effective:{" "}
                      {currentRate.updated_at
                        ? new Date(currentRate.updated_at).toLocaleDateString()
                        : "—"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-accent/60" />
                    <span>By: {currentRate.profiles?.full_name || "Admin"}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Update Rate Form */}
          <div className="lg:col-span-2">
            <div className="h-full rounded-2xl border border-border/40 bg-card/30 p-8 backdrop-blur-sm">
              <h2 className="text-2xl font-serif mb-6 flex items-center gap-3">
                <Plus className="h-6 w-6 text-accent" />
                Update Exchange Rate
              </h2>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-muted-foreground">
                    New Rate (1 USD to MMK)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground">
                      <DollarSign className="h-5 w-5" />
                    </div>
                    <input
                      type="number"
                      value={newRate}
                      onChange={(e) => setNewRate(e.target.value)}
                      placeholder="e.g. 3500"
                      className="w-full bg-background border border-border/50 rounded-xl pl-12 pr-4 py-4 text-2xl font-serif focus:outline-none focus:ring-1 focus:ring-accent transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground italic mt-2">
                    Rate must be a positive number. Changes take effect immediately for all new
                    orders and cart calculations.
                  </p>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={handleCreateRate}
                    disabled={isPending || !newRate}
                    className="flex items-center gap-2 rounded-xl bg-accent px-8 py-4 font-serif font-bold text-accent-foreground transition-all hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    {isPending ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      <>
                        Update Rate
                        <Save className="h-5 w-5 group-hover:scale-110 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* History Table */}
        <div className="rounded-2xl border border-border/40 bg-card/30 backdrop-blur-sm overflow-hidden">
          <div className="p-8 border-b border-border/40 flex items-center justify-between">
            <h2 className="text-2xl font-serif flex items-center gap-3">
              <History className="h-6 w-6 text-accent" />
              Rate History
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border/20 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  <th className="px-8 py-6 font-bold">Status</th>
                  <th className="px-8 py-6 font-bold">Rate (MMK)</th>
                  <th className="px-8 py-6 font-bold">Previous Rate</th>
                  <th className="px-8 py-6 font-bold">Updated By</th>
                  <th className="px-8 py-6 font-bold">Date</th>
                </tr>
              </thead>
              <tbody>
                {history.map((rate, index) => {
                  const prevRate = history[index + 1];
                  const isCurrent = index === 0;

                  return (
                    <tr
                      key={rate.id}
                      className="border-b border-border/10 last:border-0 hover:bg-white/5 transition-colors"
                    >
                      <td className="px-8 py-6">
                        {isCurrent ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/20 text-accent text-[10px] font-bold border border-accent/20">
                            <CheckCircle2 className="h-3 w-3" />
                            ACTIVE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/20 text-muted-foreground text-[10px] font-bold border border-border/20">
                            <Clock className="h-3 w-3" />
                            INACTIVE
                          </span>
                        )}
                      </td>
                      <td className="px-8 py-6">
                        <span className="font-serif text-xl font-bold">{formatMMK(rate.rate)}</span>
                      </td>
                      <td className="px-8 py-6 text-muted-foreground">
                        {prevRate ? `${formatMMK(prevRate.rate)}` : "---"}
                      </td>
                      <td className="px-8 py-6 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-[10px] font-bold text-accent">
                            {(rate.profiles?.full_name || "Admin").charAt(0)}
                          </div>
                          {rate.profiles?.full_name || "Admin"}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm text-muted-foreground">
                        {rate.updated_at ? new Date(rate.updated_at).toLocaleString() : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
