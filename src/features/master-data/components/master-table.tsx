import { PencilIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { MasterItem } from "../resources";

type MasterTableProps = {
  items: MasterItem[];
  nameHeading: string;
  /** Loading, error, or empty text shown instead of rows. */
  message: string | null;
  onEdit: (item: MasterItem) => void;
};

export function MasterTable({ items, nameHeading, message, onEdit }: MasterTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{nameHeading}</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {message ? (
            <TableRow>
              <TableCell colSpan={2} className="h-24 text-center text-muted-foreground">{message}</TableCell>
            </TableRow>
          ) : (
            items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => onEdit(item)}>
                    <PencilIcon />
                    Ubah
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
