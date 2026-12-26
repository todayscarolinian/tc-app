import {
  SidebarProvider,
  SidebarInset,
} from "@todayscarolinian/ui/components/sidebar";
import { StaffSidebar } from "@/components/staff/staff-sidebar";

export function StaffShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <StaffSidebar />
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  );
}
