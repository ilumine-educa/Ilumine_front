import Link from "next/link";
import type { FaqItem } from "./faqSection";

export const homeFaq = [
  {
    question: "O que é o Ilumine?",
    answer:
      "O Ilumine é a plataforma educacional da Ilumine.Educa. Com jogos e trilhas de aprendizagem, a criança pode praticar a formação de palavras e a contagem no seu próprio ritmo.",
  },
  {
    question: "Para quem a plataforma é indicada?",
    answer:
      "O cadastro de perfis é voltado a crianças de 4 a 14 anos, com acompanhamento de um responsável. O projeto tem foco na inclusão de crianças neurodivergentes e acolhe diferentes formas de aprender.",
  },
  {
    question: "Quais neurodivergências a plataforma atende?",
    answer:
      "As atividades são organizadas por habilidades e fases. A plataforma não define trilhas por diagnóstico. Você pode explorar os jogos e as opções de acessibilidade para descobrir o que faz sentido para a sua criança.",
  },
  {
    question: "Como funciona a alfabetização personalizada?",
    answer:
      "Na trilha de Português, a criança pratica a formação de palavras com sílabas em desafios organizados por fases. Ela pode avançar no seu ritmo e usar os recursos de acessibilidade disponíveis. As fases seguem uma sequência planejada.",
  },
  {
    question: "Como a inteligência artificial auxilia no aprendizado?",
    answer:
      "O Lume está em desenvolvimento para esclarecer dúvidas sobre a plataforma e orientar responsáveis. Atualmente, a IA ainda não está disponível ao público e não adapta as atividades que a criança recebe.",
  },
  {
    question: "Como posso acompanhar a evolução da minha criança?",
    answer:
      "Na área do responsável, abra Monitoramento e selecione o perfil da criança e o período. Quando há registros disponíveis, você pode consultar as atividades concluídas, o tempo de uso, a rotina semanal e o histórico.",
  },
  {
    question: "A plataforma substitui o acompanhamento de profissionais especializados?",
    answer:
      "Não. O Ilumine oferece atividades educacionais que podem complementar a rotina de aprendizagem. Avaliação, diagnóstico e acompanhamento individual continuam sendo atribuições dos profissionais especializados.",
  },
  {
    question: "Os dados da minha criança estão seguros?",
    answer: (
      <>
        A área do responsável exige login, e o acesso aos perfis é restrito à
        conta à qual estão vinculados. Saiba quais dados podem ser tratados e
        para quais finalidades na{" "}
        <Link href="/termos-e-privacidade#dados">Política de Privacidade</Link>.
      </>
    ),
  },
] satisfies readonly FaqItem[];
