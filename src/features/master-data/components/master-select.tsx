import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { OptionSelect, SelectField } from "@/features/products/components/form-fields";
import { getAllMasterItems } from "@/services/master-data-service";
import { RESOURCES, type ResourceKind } from "../resources";

const ALL = "all";

type MasterSelectProps = {
  value: string;
  onChange: (value: string) => void;
  /** Adds an "all" option (value "all"), for list filters. */
  includeAll?: boolean;
  /** Shows a field label and error message, for forms. */
  id?: string;
  error?: string;
};

function MasterSelect({ kind, value, onChange, includeAll, id, error }: MasterSelectProps & { kind: ResourceKind }) {
  const { label } = RESOURCES[kind];
  const query = useQuery({
    queryKey: ["master-data", kind, "options"],
    queryFn: () => getAllMasterItems(kind),
  });
  const options = (query.data ?? []).map((item) => ({ value: item.id, label: item.name }));
  if (includeAll) options.unshift({ value: ALL, label: `Semua ${label.toLowerCase()}` });

  const props = {
    value,
    onChange,
    options,
    placeholder: query.isPending ? "Memuat..." : `Pilih ${label.toLowerCase()}`,
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="w-full">
        {id ? <SelectField id={id} label={label} error={error} {...props} /> : <OptionSelect {...props} />}
      </div>
      {query.isError && (
        <Button type="button" variant="link" size="sm" onClick={() => query.refetch()}>
          Gagal memuat {label.toLowerCase()}. Coba lagi
        </Button>
      )}
    </div>
  );
}

export const CategorySelect = (props: MasterSelectProps) => <MasterSelect kind="category" {...props} />;
export const BrandSelect = (props: MasterSelectProps) => <MasterSelect kind="brand" {...props} />;
