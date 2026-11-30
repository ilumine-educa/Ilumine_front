import Image from "next/image";

export default function Loading() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-surface">
      {/* Logo animada */}
      <div className="animate-pulse">
        <Image
          src="/logo.png"
          alt="Ilumine"
          width={180}
          height={62}
          priority
          className="h-auto w-36 sm:w-44"
        />
      </div>

      {/* Indicador */}
      <div className="flex flex-col items-center gap-3">
        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-border">
          <div className="h-full w-1/2 animate-[loading_1.5s_ease-in-out_infinite] rounded-full bg-primary" />
        </div>

        <p role="status" className="text-sm font-medium text-text-secondary">
          Carregando seu espaço…
        </p>
      </div>
    </div>
  );
}
