import StaffDashboardShell from "@/components/layout/StaffDashboardShell";

export default function StaffLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <StaffDashboardShell>{children}</StaffDashboardShell>;
}
