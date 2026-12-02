
"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import {
  IconPalette,
  IconChevronDown,
  IconCheck,
  IconSnowflake,
  IconSun,
  IconMoon,
} from "@tabler/icons-react";

type Theme = "cold" | "warm" | "dark";

const themes = [
  {
    id: "cold" as Theme,
    label: "Tons Frios",
    description: "Azul e Laranja",
    icon: IconSnowflake,
  },
  {
    id: "warm" as Theme,
    label: "Tons Quentes",
    description: "Areia, caramelo e marrom",
    icon: IconSun,
  },
  {
    id: "dark" as Theme,
    label: "Modo escuro",
    description: "Marinho e grafite",
    icon: IconMoon,
  },
];

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem("ilumine-theme");
    return saved === "warm" || saved === "dark" ? saved : "cold";
  } catch {
    // Navegadores com armazenamento bloqueado continuam funcionando no tema padrão.
    return "cold";
  }
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("ilumine-theme-change", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("ilumine-theme-change", listener);
  };
}

export function ThemeSync() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "cold");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return null;
}

export default function ThemeSelector({ floating = false }: { floating?: boolean }) {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "cold");
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (container.current && !container.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function handleThemeChange(newTheme: Theme) {
    try {
      localStorage.setItem("ilumine-theme", newTheme);
    } catch {
      // Sem persistência, ainda aplicamos o tema nesta sessão.
    }
    window.dispatchEvent(new Event("ilumine-theme-change"));

    setOpen(false);
  }

  return (
    <div ref={container} className={floating ? "sm:relative" : "relative"}>
      {/* Botão do seletor */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Alterar tema"
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-expanded={open}
        className="
          flex w-full items-center justify-center gap-2
          rounded-full border border-border
          px-3 py-2.5
          text-text-primary
          duration-200
          hover:bg-surface-secondary
        "
      >
        <IconPalette size={20} stroke={1.8} />

        <span className="text-sm font-medium">Tema</span>

        <IconChevronDown
          size={16}
          className={`
            transition-transform duration-200
            ${open ? "rotate-180" : ""}
          `}
        />
      </button>

      {/* Menu de temas */}
      <div
        id={menuId}
        role="menu"
        aria-label="Temas"
        className={`
          z-[60]
          rounded-2xl border border-border
          bg-surface p-2 shadow-lg
          transition-all duration-200

          ${floating
            ? "absolute top-full max-sm:inset-x-4 max-sm:transition-opacity sm:right-0 sm:w-64 sm:transition-all"
            : "w-full transition-all xl:absolute xl:right-0 xl:top-full"}
          xl:mt-3 xl:w-64

          ${
            open
              ? `visible opacity-100 ${floating ? "mt-2 max-xl:max-h-[calc(100dvh-6rem)] max-xl:overflow-y-auto sm:mt-3 sm:translate-y-0" : "mt-3 translate-y-0"}`
              : `invisible absolute overflow-hidden opacity-0 ${floating ? "sm:translate-y-2" : "h-0 translate-y-2 xl:h-auto"}`
          }
        `}
      >
        <div className="px-3 py-2">
          <p className="text-sm font-semibold text-text-primary">
            Aparência
          </p>

          <p className="text-xs text-text-secondary">
            Escolha seu tema preferido
          </p>
        </div>

        <div className="mt-1 flex flex-col gap-1">
          {themes.map((item) => {
            const Icon = item.icon;
            const active = theme === item.id;

            return (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => handleThemeChange(item.id)}
                className={`
                  flex w-full items-center gap-3
                  rounded-xl p-3 text-left
                  transition-colors duration-200
                  ${
                    active
                      ? "bg-primary-light"
                      : "hover:bg-surface-secondary"
                  }
                `}
              >
                <span
                  className={`
                    flex size-10 shrink-0 items-center
                    justify-center rounded-xl
                    ${
                      active
                        ? "bg-primary text-text-inverse"
                        : "bg-surface-secondary text-text-secondary"
                    }
                  `}
                >
                  <Icon size={21} stroke={1.8} />
                </span>

                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-semibold text-text-primary">
                    {item.label}
                  </span>

                  <span className="text-xs text-text-secondary">
                    {item.description}
                  </span>
                </span>

                {active && (
                  <IconCheck
                    size={19}
                    className="shrink-0 text-on-primary-light"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
