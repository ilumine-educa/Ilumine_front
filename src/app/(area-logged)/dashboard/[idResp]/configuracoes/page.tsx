import { getFamily } from "@/src/lib/responsible/family";
import SettingsForm from "@/src/components/area-logged/responsible/settingsForm";

export default async function SettingsPage({ params }: { params: Promise<{ idResp: string }> }) {
  const { idResp } = await params;
  const { demo, account, settings } = await getFamily(idResp);
  return <SettingsForm demo={demo} account={account} settings={settings} />;
}
