import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2 } from "lucide-react";

interface Entry {
  index: number;
  date: string;
  amount: number;
}

interface CategoryCardProps {
  title: string;
  entries: Entry[];
  onAdd: (amount: number) => void;
  onDelete: (index: number) => void;
  total: number;
}

const CategoryCard = ({ title, entries, onAdd, onDelete, total }: CategoryCardProps) => {
  const [amount, setAmount] = useState("");

  const numericAmount = Number(amount);
  const validAmount = Number.isFinite(numericAmount) && numericAmount > 0;

  const handleAdd = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validAmount) return;
    onAdd(numericAmount);
    setAmount("");
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-bold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="flex items-center gap-2" onSubmit={handleAdd}>
          <Input
            type="number"
            placeholder="المبلغ"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="text-right"
            aria-label={`مبلغ ${title}`}
            inputMode="decimal"
            step="any"
          />
          <Button type="submit" disabled={!validAmount} size="sm" className="shrink-0 gap-1">
            <Plus className="h-4 w-4" />
            إضافة
          </Button>
        </form>

        {entries.length > 0 && (
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-right font-semibold">التاريخ</TableHead>
                  <TableHead className="text-right font-semibold">المبلغ</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.index}>
                    <TableCell className="text-right text-sm">{entry.date}</TableCell>
                    <TableCell className="text-right text-sm font-medium">{entry.amount.toLocaleString("ar-EG")}</TableCell>
                    <TableCell>
                      <button
                        type="button"
                        aria-label={`حذف مبلغ ${entry.amount} من ${title}`}
                        onClick={() => onDelete(entry.index)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-muted-foreground hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <div className="flex justify-between items-center pt-2 border-t">
          <span className="text-sm font-semibold">الإجمالي:</span>
          <span className="text-lg font-bold">{total.toLocaleString("ar-EG")}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default CategoryCard;
