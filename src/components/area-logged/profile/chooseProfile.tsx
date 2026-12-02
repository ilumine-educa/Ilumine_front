"use client";

import { useRouter } from "next/navigation";

import { profileContainer } from "./profileLayout";
import ProfileAnnouncements from "./profileAnnouncements";
import { useState } from "react";
import ProfileCard from "./profileCard";
import Hero from "../../reusable/hero";

interface Child {
  id: string;
  name: string;
  age: number;
}

interface ChooseProfileProps {
  responsibleId: string;
  profiles: Child[];
}

export default function ChooseProfile({
  responsibleId,
  profiles: children,
}: ChooseProfileProps) {
  const router = useRouter();
  const hasChildren = children.length > 0;
  // Já deixa a primeira criança selecionada: um clique no card basta para entrar.
  const [childId, setChildId] = useState(children[0]?.id ?? "");

  return (
    <>
      <Hero
        title={<>Como deseja continuar?</>}
        description={
          <>Escolha um perfil para acessar o ambiente do Ilumine Educa.</>
        }
        decorations
        wave
        align="center"
        className="
          lg:[@media(height<48rem)]:py-12!
          lg:[@media(height<48rem)]:[&_[data-hero-accent=spark]]:left-[22%]
          lg:[@media(height<48rem)]:[&_[data-hero-accent=ring]]:right-[18%]
        "
      />
      <section className="shadow-black/50 shadow-md py-12 lg:[@media(height<48rem)]:pt-8">
        <div className={profileContainer}>
          {/* Escolha de perfil */}
          <div className="flex flex-col gap-5">
            {/* Criança */}
            <ProfileCard
              title={hasChildren ? "Criança" : "Cadastrar criança"}
              description={
                hasChildren
                  ? "Escolha um perfil infantil para acessar jogos e atividades personalizadas de aprendizagem."
                  : "Cadastre uma criança para começar a explorar os jogos e atividades do Ilumine."
              }
              href={
                hasChildren ? undefined : `/dashboard/${responsibleId}/filhos?novo=1`
              }
              onClick={
                hasChildren
                  ? () => {
                      if (!childId) return;

                      router.push(
                        `/escolher-jogo/${encodeURIComponent(responsibleId)}/${encodeURIComponent(childId)}`,
                      );
                    }
                  : undefined
              }
              options={
                hasChildren
                  ? children.map((child) => ({
                      id: child.id,
                      label: `${child.name} — ${child.age} anos`,
                    }))
                  : undefined
              }
              selectedValue={childId}
              onSelect={setChildId}
            />

            {/* Responsável */}
            <ProfileCard
              title="Responsável"
              description="Acompanhe o desenvolvimento das crianças, visualize indicadores de aprendizagem e gerencie seus perfis."
              href={`/dashboard/${responsibleId}`}
            />
          </div>
          <div className="border border-border rounded-full my-5" />
          {/* Anúncios */}
          <ProfileAnnouncements />
        </div>
      </section>
    </>
  );
}
