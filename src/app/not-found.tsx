import Link from "next/link";
import { BrandMark } from "@/components/shell/brand-mark";

export const metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <main id="contenido" className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
      <BrandMark className="size-12" />
      <h1 className="mt-2 text-2xl font-semibold text-ink">Esta página no existe</h1>
      <p className="text-ink-soft">El enlace cambió o quedó mal escrito.</p>
      <Link href="/" className="mt-3 inline-flex h-11 items-center rounded-xl bg-accent px-5 font-semibold text-on-accent hover:bg-accent-press">
        Ir al inicio
      </Link>
    </main>
  );
}
