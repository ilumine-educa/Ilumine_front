import ContactOptions from "@/src/components/landing-page/contato/components/contactOptions";
import ContactEmail from "@/src/components/landing-page/contato/components/contactEmail";
import CallToAction from "@/src/components/reusable/cta/callToAction";
import Hero from "@/src/components/reusable/hero";

export default function contatoPage() {
  return (
    <>
      <Hero
        title="Vamos conversar?"
        description="Tem alguma dúvida, sugestão ou quer conhecer melhor o Ilumine? Será um prazer conversar com você."
        align="center"
        decorations={false}
        className="pt-24! pb-6! sm:pt-30! sm:pb-8! lg:pt-36!"
      />
      <section
        id="contato"
        className="
        relative isolate overflow-hidden
        bg-background pb-20 sm:pb-28
      "
      >
        <div className="mx-auto w-full max-w-[100rem] px-4 sm:px-8 lg:px-12 min-[1921px]:max-w-[min(83.333vw,133.333rem)] min-[1921px]:px-[min(2.5vw,4rem)]">
          {/* Opções de contato */}
          <ContactOptions />

          {/* E-mail */}
          <ContactEmail />

          {/* Redes sociais */}
          <CallToAction
            size="compact"
            layout="horizontal"
            title="Acompanhe o Ilumine"
            highlight="nas redes sociais!"
            description="Fique por dentro das novidades, dos projetos e de tudo que estamos construindo para transformar a aprendizagem."
            primaryAction={{
              label: "Instagram",
              href: "https://www.instagram.com/ilumine.educa/",
            }}
            secondaryAction={{
              label: "LinkedIn",
              href: "https://www.linkedin.com/in/ilumine/",
            }}
            className="mt-8 lg:mt-10 lg:px-14"
            contentClassName="max-w-none! gap-5! lg:gap-10! [&_h2]:mt-0 [&_p]:max-w-[54ch]"
            actionsClassName="mt-0! flex-row! flex-wrap"
          />
        </div>
      </section>
    </>
  );
}
