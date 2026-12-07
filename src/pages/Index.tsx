import { format, subDays } from "date-fns";
import { Send } from "lucide-react";
import CategoryCard from "@/components/CategoryCard";
import { Button } from "@/components/ui/button";
import { useLocalEntries } from "@/hooks/useLocalEntries";

const WHATSAPP_NUMBER = "962788888781";

function formatReportLine(label: string, amount: number, amountFirst = false) {
  const amountText = amount.toLocaleString("en-US", { useGrouping: false });
  const [first, second] = amountFirst ? [amountText, label] : [label, amountText];
  return first.padEnd(Math.max(24, first.length + 1)) + second;
}

const Index = () => {
  const displayDate = format(new Date(), "dd/MM/yyyy");

  const cash = useLocalEntries("accounting_cash", displayDate);
  const purchases = useLocalEntries("accounting_purchases", displayDate);
  const balance = useLocalEntries("accounting_balance", displayDate);
  const tobacco = useLocalEntries("accounting_tobacco", displayDate);
  const sales = useLocalEntries("accounting_sales", displayDate);

  const categories = [
    { label: "مشتريات", ...purchases },
    { label: "نقدي", ...cash },
    { label: "رصيد", ...balance },
    { label: "دخان", ...tobacco },
    { label: "مبيعات", ...sales },
  ];

  const sendReport = () => {
    const reportDate = format(subDays(new Date(), 1), "dd/MM/yyyy");
    const message = [
      reportDate,
      formatReportLine("مشتريات", purchases.total),
      formatReportLine("نقدي", cash.total),
      formatReportLine("رصيد", balance.total),
      formatReportLine("دخان", tobacco.total),
      formatReportLine("مبيعات", sales.total, true),
    ].join("\n");

    const reportUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(reportUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen pb-12">
      <header className="sticky top-0 z-10 bg-primary text-primary-foreground py-4 px-4 shadow-sm">
        <h1 className="text-center text-lg font-bold">المحاسبة اليومية</h1>
      </header>

      <main className="mx-auto mt-6 max-w-2xl space-y-4 px-4">
        {categories.some(({ storageFailed }) => storageFailed) && (
          <p role="alert" className="text-sm text-destructive">
            تعذّر الوصول إلى التخزين المحلي أو حفظ التغييرات. قد تفقد التغييرات عند إغلاق الصفحة.
          </p>
        )}

        <p id="amount-save-hint" className="text-sm text-muted-foreground">
          اكتب المبلغ واضغط خارج الخانة لحفظه تلقائيًا.
        </p>

        {categories.map(({ label, entries, addEntry, deleteEntry, total }) => (
          <CategoryCard
            key={label}
            title={label}
            entries={entries}
            onAdd={addEntry}
            onDelete={deleteEntry}
            total={total}
          />
        ))}

        <Button type="button" size="lg" className="w-full gap-2 text-base" onClick={sendReport}>
          <Send className="h-5 w-5" />
          إرسال التقرير واتساب
        </Button>
      </main>
    </div>
  );
};

export default Index;
