"use client";

import Script from "next/script";

export default function VLibras() {
  const initializeVLibras = () => {
    if (!window.VLibras) {
      console.error("VLibras não foi carregado.");
      return;
    }

    new window.VLibras.Widget("https://vlibras.gov.br/app");
  };

  return (
    <>
      <div className="enabled">
        <div vw-access-button="" className="active" />
        <div vw-plugin-wrapper="">
          <div className="vw-plugin-top-wrapper" />
        </div>
      </div>

      <Script
        src="https://vlibras.gov.br/app/vlibras-plugin.js"
        strategy="afterInteractive"
        onReady={initializeVLibras}
        onError={() => console.error("Erro ao carregar o script VLibras.")}
      />
    </>
  );
}
