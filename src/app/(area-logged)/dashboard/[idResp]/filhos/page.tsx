import { getFamily } from "@/src/lib/responsible/family";
import ChildrenManager from "@/src/components/area-logged/responsible/childrenManager";

export default async function ChildrenPage({ params, searchParams }: { params: Promise<{ idResp: string }>; searchParams: Promise<{ novo?: string }> }) {
  const { idResp } = await params;
  const { demo, account, children } = await getFamily(idResp);
  const { novo } = await searchParams;
  return <ChildrenManager key={children.map(child => child.id).join(",")} demo={demo} profiles={children} responsibleId={account.id} createInitially={novo === "1"} />;
}
