// Componente de servidor: o ano aparece no HTML inicial, sem depender de JS.
// "use cache" evita o erro de prerender do Next 16 para valores de data/hora.
export default async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
