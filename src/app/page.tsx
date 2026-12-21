import { AppLayout } from "@/components/layout/app-layout";
import UserDashboard from "@/app/(dashboard)/user/page";

export default function Home() {
  return (
    <AppLayout>
      <UserDashboard />
    </AppLayout>
  );
}
