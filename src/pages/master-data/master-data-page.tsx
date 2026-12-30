import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PlusIcon, SearchIcon } from "lucide-react";

import { PageHeader } from "@/components/molecules/page-header";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { MasterFormDialog } from "@/features/master-data/components/master-form-dialog";
import { MasterTable } from "@/features/master-data/components/master-table";
import { RESOURCES, type MasterItem, type ResourceKind } from "@/features/master-data/resources";
import { getMasterItems } from "@/services/master-data-service";

const PAGE_SIZE = 10;

export default function MasterDataPage({ kind }: { kind: ResourceKind }) {
  const { label } = RESOURCES[kind];
  const lowerLabel = label.toLowerCase();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  /** null: dialog closed, "new": adding, an item: editing. */
  const [target, setTarget] = useState<MasterItem | "new" | null>(null);

  const params = { page, limit: PAGE_SIZE, search: search.trim() || undefined };
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["master-data", kind, "list", params],
    queryFn: () => getMasterItems(kind, params),
    placeholderData: keepPreviousData,
  });
  const totalPages = data?.pagination?.totalPages ?? 1;
  const message = error?.message
    ?? (isPending ? "Memuat data..." : !data?.items.length ? `Belum ada ${lowerLabel} yang cocok.` : null);

  return (
    <>
      <PageHeader
        title={label}
        description={`Kelola master ${lowerLabel} produk.`}
        actions={
          <Button onClick={() => setTarget("new")}>
            <PlusIcon />
            Tambah {label}
          </Button>
        }
      />

      <InputGroup>
        <InputGroupAddon><SearchIcon /></InputGroupAddon>
        <InputGroupInput aria-label={`Cari ${lowerLabel}`} placeholder={`Cari nama ${lowerLabel}`} value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </InputGroup>

      <MasterTable items={data?.items ?? []} nameHeading={`Nama ${lowerLabel}`} message={message} onEdit={setTarget} />

      {error && <Button variant="outline" className="self-center" onClick={() => refetch()}>Coba lagi</Button>}

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-3 text-sm text-muted-foreground">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</Button>
          Halaman {page} dari {totalPages}
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Berikutnya</Button>
        </div>
      )}

      {target && (
        <MasterFormDialog kind={kind} item={target === "new" ? undefined : target} onClose={() => setTarget(null)} />
      )}
    </>
  );
}
