
import {
  IconMail,
  IconMessageCircleQuestion,
  IconHeartHandshake,
} from "@tabler/icons-react";

import type { ContactOption } from "./contact.types";

export const contactEmail = "ilumine.edu@gmail.com";

export function contactMailto(subject: string) {
  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}`;
}

export const contactOptions: ContactOption[] = [
  {
    icon: IconMail,
    title: "Contato geral",
    description: "Dúvidas, informações e outras solicitações.",
    action: "Enviar e-mail",
    href: contactMailto("Contato geral"),
  },
  {
    icon: IconMessageCircleQuestion,
    title: "Suporte",
    description: "Precisa de ajuda com a plataforma? Fale com a gente.",
    action: "Solicitar suporte",
    href: contactMailto("Suporte"),
  },
  {
    icon: IconHeartHandshake,
    title: "Parcerias",
    description: "Vamos construir novas possibilidades juntos?",
    action: "Seja um parceiro",
    href: contactMailto("Parcerias"),
  },
];
