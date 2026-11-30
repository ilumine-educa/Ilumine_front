import { getFamily } from "@/src/lib/responsible/family";
import ChildrenManager from "@/src/components/area-logged/responsible/childrenManager";

// Limites estáveis (calculados no servidor) evitam divergência de fuso/data
// entre o HTML renderizado e a hidratação no navegador.
function birthDateLimits() {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const [year, month, day] = today.split("-").map(Number);
  const yearsAgo = (years: number) => {
    const date = new Date(Date.UTC(year - years, month - 1, day, 12));
    // 29/02 em ano não bissexto: usa o último dia do mês anterior.
    if (date.getUTCMonth() !== month - 1) date.setUTCDate(0);
    return date.toISOString().slice(0, 10);
  };
  // Idade aceita: 4 a 14 anos. Nascimento mais recente = 4 anos atrás;
  // nascimento mais antigo = 14 anos atrás.
  return { minBirthDate: yearsAgo(14), maxBirthDate: yearsAgo(4) };
}

export default async function ChildrenPage({ params, searchParams }: { params: Promise<{ idResp: string }>; searchParams: Promise<{ novo?: string; cadastrada?: string }> }) {
  const { idResp } = await params;
  const { demo, account, children } = await getFamily(idResp);
  const { novo, cadastrada } = await searchParams;
  const { minBirthDate, maxBirthDate } = birthDateLimits();
  // A chave inclui ?novo=1 para reabrir o formulário em uma nova navegação.
  return <ChildrenManager key={children.map(child => child.id).join(",") + (novo === "1" ? ":novo" : "")} demo={demo} profiles={children} responsibleId={account.id} createInitially={novo === "1"} created={cadastrada === "1"} minBirthDate={minBirthDate} maxBirthDate={maxBirthDate} />;
}
