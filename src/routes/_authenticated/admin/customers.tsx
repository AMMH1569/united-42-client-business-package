import { createFileRoute } from "@tanstack/react-router";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getAdminCustomers } from "@/lib/management.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { User, Mail, Calendar, ShoppingBag, DollarSign, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/customers")({
  component: AdminCustomers,
});

const PAGE_SIZE = 24;

function AdminCustomers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "customers", page, debouncedSearch],
    queryFn: () =>
      getAdminCustomers({
        data: { page, pageSize: PAGE_SIZE, search: debouncedSearch || undefined },
      }),
    placeholderData: keepPreviousData,
  });

  const filteredCustomers = data?.customers ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-serif">Customer Management</h2>
          <p className="text-muted-foreground">Manage user profiles and track customer activity</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search customers..." 
            className="pl-9 bg-background/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-sm text-destructive">{(error as Error)?.message || "Failed to load customers."}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>Retry</Button>
        </div>
      )}

      {isLoading && !data && (
        <p className="py-20 text-center text-muted-foreground italic">Loading customers...</p>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredCustomers.map((customer: any) => (
          <Card key={customer.id} className="bg-background/50 backdrop-blur-sm border-primary/10 overflow-hidden group">
            <CardContent className="p-0">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                    <User className="h-6 w-6" />
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {customer.user_roles?.map((ur: any) => (
                      <Badge key={ur.role} variant="outline" className="text-[10px] bg-primary/5 border-primary/20 text-primary capitalize">
                        {ur.role.replace("_", " ")}
                      </Badge>
                    ))}
                    {!customer.user_roles?.length && (
                      <Badge variant="outline" className="text-[10px] text-muted-foreground">User</Badge>
                    )}
                  </div>
                </div>
                
                <h3 className="font-bold text-lg">{customer.full_name || "Anonymous User"}</h3>
                
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" />
                    <span className="truncate">{customer.email || "No email"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Joined {format(new Date(customer.created_at), "MMM d, yyyy")}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="bg-primary/5 rounded-lg p-2 border border-primary/5">
                      <p className="text-[8px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-1">
                        <ShoppingBag className="h-2 w-2" /> Orders
                      </p>
                      <p className="text-sm font-bold">{customer.total_orders || 0}</p>
                    </div>
                    <div className="bg-primary/5 rounded-lg p-2 border border-primary/5">
                      <p className="text-[8px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-1">
                        <DollarSign className="h-2 w-2" /> Total Spent
                      </p>
                      <p className="text-sm font-bold">{formatCurrency(customer.total_spent || 0)}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-muted/30 px-6 py-3 border-t flex items-center justify-between group-hover:bg-muted/50 transition-colors">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">ID: {customer.id.slice(0, 8)}</span>
                <button className="text-xs font-bold text-primary hover:underline transition-all">
                  Details
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
        {!isLoading && filteredCustomers.length === 0 && (
          <div className="col-span-full py-20 text-center border border-dashed rounded-xl border-primary/10">
            <p className="text-muted-foreground italic">No customers found matching your search.</p>
          </div>
        )}
      </div>

      {total > 0 && (
        <div className="flex items-center justify-between border-t border-primary/10 pt-4">
          <p className="text-xs text-muted-foreground">
            Showing {(page - 1) * PAGE_SIZE + 1}&ndash;{Math.min(page * PAGE_SIZE, total)} of {total} customers
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">Page {page} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

