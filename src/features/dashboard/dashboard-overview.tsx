import { PageHeader } from "@/components/molecules/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRupiah } from "@/lib/format";

// Dummy data
const stats = [
  { title: "Penjualan Hari Ini", value: formatRupiah(2450000) },
  { title: "Transaksi", value: "48" },
  { title: "Produk Terjual", value: "213" },
  { title: "Stok Menipis", value: "7" },
];

const recentTransactions = [
  { id: "TRX-0048", time: "14:32", items: 5, total: 87500 },
  { id: "TRX-0047", time: "14:10", items: 2, total: 24000 },
  { id: "TRX-0046", time: "13:55", items: 9, total: 156000 },
  { id: "TRX-0045", time: "13:21", items: 3, total: 41500 },
  { id: "TRX-0044", time: "12:48", items: 1, total: 8000 },
];

type DashboardOverviewProps = {
  title?: string;
  description?: string;
};

export function DashboardOverview({
  title = "Dashboard",
  description = "Ringkasan aktivitas toko hari ini.",
}: DashboardOverviewProps) {
  return (
    <>
      <PageHeader title={title} description={description} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} size="sm">
            <CardHeader>
              <CardDescription>{stat.title}</CardDescription>
              <CardTitle className="text-2xl">{stat.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaksi Terbaru</CardTitle>
          <CardDescription>5 transaksi terakhir hari ini.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No. Transaksi</TableHead>
                <TableHead>Waktu</TableHead>
                <TableHead className="text-right">Item</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactions.map((trx) => (
                <TableRow key={trx.id}>
                  <TableCell className="font-medium">{trx.id}</TableCell>
                  <TableCell>{trx.time}</TableCell>
                  <TableCell className="text-right">{trx.items}</TableCell>
                  <TableCell className="text-right">
                    {formatRupiah(trx.total)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
