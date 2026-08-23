import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getAdminCustomers } from "@/lib/management.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { User, Mail, Calendar, Shield } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/customers")({
  component: AdminCustomers,
});

function AdminCustomers() {
  const { data: customers } = useSuspenseQuery({
    queryKey: ["admin", "customers"],
    queryFn: () => getAdminCustomers(),
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif">Customer Management</h2>
        <p className="text-muted-foreground">Manage user profiles and roles</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {customers.map((customer: any) => (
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
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" />
                    <span className="truncate">{customer.email || "No email"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Joined {format(new Date(customer.created_at), "MMM d, yyyy")}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-muted/30 px-6 py-3 border-t flex items-center justify-between group-hover:bg-muted/50 transition-colors">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">ID: {customer.id.slice(0, 8)}...</span>
                <button className="text-xs font-bold text-primary hover:underline transition-all">
                  View Profile
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
