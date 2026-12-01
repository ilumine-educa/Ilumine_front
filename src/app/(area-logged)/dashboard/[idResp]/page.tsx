import { getFamily } from "@/src/lib/responsible/family";
import { getMonitoringWeek, readMonitoring } from "@/src/lib/responsible/monitoring";
import type { MonitoringData, MonitoringPeriod } from "@/src/lib/responsible/monitoringTypes";
import Monitoring from "@/src/components/area-logged/responsible/monitoring";

type Filters = { crianca?: string | string[]; periodo?: string | string[]; pagina?: string | string[] };

export default async function MonitoringPage({ params, searchParams }: {
  params: Promise<{ idResp: string }>;
  searchParams: Promise<Filters>;
}) {
  const [{ idResp }, filters] = await Promise.all([params, searchParams]);
  const { account, children, demo } = await getFamily(idResp);
  const childId = (children.find(child => child.id === filters.crianca) ?? children[0])?.id ?? "";
  const period: MonitoringPeriod = filters.periodo === "30" ? "30" : "7";
  const historyPage = typeof filters.pagina === "string" && /^[1-9]\d{0,5}$/.test(filters.pagina) ? Number(filters.pagina) : 1;
  const now = new Date();
  let data: MonitoringData;
  if (demo) data = { status: "demo" };
  else if (!childId) data = { status: "no-child" };
  else data = await readMonitoring(childId, period, historyPage, now);

  return <Monitoring
    responsibleId={account.id}
    profiles={children.map(({ id, name, age }) => ({ id, name, age }))}
    childId={childId}
    period={period}
    days={getMonitoringWeek(now)}
    data={data}
  />;
}
