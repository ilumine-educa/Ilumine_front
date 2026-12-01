import Image from "next/image";
import styles from "./loading.module.css";

export default function Loading({ fullScreen = false }: { fullScreen?: boolean }) {
  return (
    <div data-area-loading className={`flex w-full flex-col items-center justify-center gap-6 bg-surface px-4 py-8 text-center sm:gap-7 ${fullScreen ? "min-h-dvh" : ""}`}>
        <Image
          src="/logo.png"
          alt="Ilumine"
          width={208}
          height={72}
          priority
          className="brand-logo h-auto w-40 sm:w-48 lg:w-52"
        />

      {/* Indicador */}
      <div className="flex flex-col items-center gap-4">
        <div aria-hidden="true" className="h-2 w-40 overflow-hidden rounded-full bg-border sm:w-48">
          <div className={`${styles.bar} h-full w-1/2 rounded-full bg-primary`} />
        </div>

        <p role="status" className="text-base font-medium text-text-secondary sm:text-lg">
          Carregando seu espaço…
        </p>
      </div>
    </div>
  );
}
