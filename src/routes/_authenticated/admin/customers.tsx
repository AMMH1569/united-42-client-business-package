import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getAdminCustomers } from "@/lib/management.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { User, Mail, Calendar, ShoppingBag, DollarSign, Search } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/customers")({
  component: AdminCustomers,
});

function AdminCustomers() {
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: customers = [] } = useSuspenseQuery({
    queryKey: ["admin", "customers"],
    queryFn: () => getAdminCustomers(),
  });

  const filteredCustomers = customers.filter((customer: any) => 
    (customer.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.phone || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        {filteredCustomers.length === 0 && (
          <div className="col-span-full py-20 text-center border border-dashed rounded-xl border-primary/10">
            <p className="text-muted-foreground italic">No customers found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}

