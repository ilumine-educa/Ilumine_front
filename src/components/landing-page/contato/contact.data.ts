
import {
  IconMail,
  IconMessageCircle,
  IconUsers,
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
    color: "bg-primary-light text-primary",
  },
  {
    icon: IconMessageCircle,
    title: "Suporte",
    description: "Precisa de ajuda com a plataforma? Fale com a gente.",
    action: "Solicitar suporte",
    href: contactMailto("Suporte"),
    color: "bg-secondary-light text-secondary-ink",
  },
  {
    icon: IconUsers,
    title: "Parcerias",
    description: "Vamos construir novas possibilidades juntos?",
    action: "Seja um parceiro",
    href: contactMailto("Parcerias"),
    color: "bg-primary-light text-primary",
  },
];
