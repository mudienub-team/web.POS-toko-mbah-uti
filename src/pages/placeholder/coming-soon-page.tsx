import { ConstructionIcon } from "lucide-react";

import { PageHeader } from "@/components/molecules/page-header";
import { useNavigation } from "@/features/navigation/use-navigation";

/** Temporary page for menu entries whose real page has not been built yet. */
export default function ComingSoonPage() {
  const { activeItem } = useNavigation();

  return (
    <>
      <PageHeader title={activeItem?.title ?? "Halaman"} />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-10 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <ConstructionIcon className="size-6" />
        </div>
        <h2 className="text-lg font-medium">Halaman sedang dikembangkan</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Fitur ini akan segera tersedia.
        </p>
      </div>
    </>
  );
}
