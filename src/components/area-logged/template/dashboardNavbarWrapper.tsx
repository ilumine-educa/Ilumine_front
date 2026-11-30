import { getSessionAccount } from "@/src/lib/responsible/session";
import DashboardNavbar from "./dashboardNavbar";

export default async function DashboardNavbarWrapper() {
  const account = await getSessionAccount();

  return <DashboardNavbar account={account} />;
}