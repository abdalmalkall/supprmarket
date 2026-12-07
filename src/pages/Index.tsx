import { useState } from "react";
import { format, parseISO, subDays } from "date-fns";
import { arSA } from "date-fns/locale";
import { Send } from "lucide-react";
import CategoryCard from "@/components/CategoryCard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLocalEntries } from "@/hooks/useLocalEntries";

const WHATSAPP_NUMBER = "962788888781";

function formatReportLine(label: string, amount: number, amountFirst = false) {
  const amountText = amount.toLocaleString("en-US");
  const [first, second] = amountFirst ? [amountText, label] : [label, amountText];
  return first.padEnd(Math.max(24, first.length + 1)) + second;
}

const Index = () => {
  const [selectedDate, setSelectedDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [calendarOpen, setCalendarOpen] = useState(false);
  const isMobile = useIsMobile();
  const displayDate = format(parseISO(selectedDate), "dd/MM/yyyy");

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

  const handleDateChange = (date: Date | undefined) => {
    if (!date) return;

    const reportDate = format(subDays(date, 1), "dd/MM/yyyy");
    const message = [
      reportDate,
      formatReportLine("مشتريات", purchases.totalForDate(reportDate)),
      formatReportLine("نقدي", cash.totalForDate(reportDate)),
      formatReportLine("رصيد", balance.totalForDate(reportDate)),
      formatReportLine("دخان", tobacco.totalForDate(reportDate)),
      formatReportLine("مبيعات", sales.totalForDate(reportDate), true),
    ].join("\n");

    setSelectedDate(format(date, "yyyy-MM-dd"));
    setCalendarOpen(false);
    const reportUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(reportUrl, "_blank", "noopener,noreferrer");
  };

  const reportButton = (
    <Button size="lg" className="w-full gap-2 text-base">
      <Send className="h-5 w-5" />
      إرسال التقرير واتساب
    </Button>
  );

  const calendarNode = (
    <Calendar
      mode="single"
      required
      selected={parseISO(selectedDate)}
      defaultMonth={parseISO(selectedDate)}
      onSelect={handleDateChange}
      locale={arSA}
      dir="rtl"
      className="rounded-[22px] bg-white"
      classNames={{
        months: "flex",
        month: "space-y-4",
        caption: "flex items-center justify-between px-2 pt-2",
        caption_label: "text-base font-semibold text-slate-900",
        nav: "flex items-center gap-2",
        nav_button:
          "h-9 w-9 rounded-full border border-slate-200 bg-white p-0 text-slate-700 opacity-100 hover:bg-slate-100",
        nav_button_previous: "static",
        nav_button_next: "static",
        head_row: "mt-2 flex w-full justify-between",
        head_cell:
          "w-9 min-[360px]:w-10 text-center text-xs font-semibold text-slate-400",
        row: "mt-2 flex w-full justify-between",
        cell: "h-9 w-9 min-[360px]:h-10 min-[360px]:w-10 p-0 text-center text-sm",
        day:
          "h-9 w-9 min-[360px]:h-10 min-[360px]:w-10 rounded-2xl text-sm font-medium text-slate-700 hover:bg-slate-100",
        day_today:
          "bg-slate-100 text-slate-900 ring-1 ring-slate-200",
        day_selected:
          "bg-slate-900 text-white hover:bg-slate-900 hover:text-white focus:bg-slate-900 focus:text-white",
        day_outside: "text-slate-300 opacity-60",
      }}
    />
  );

  return (
    <div className="min-h-screen pb-12">
      <header className="sticky top-0 z-10 bg-primary text-primary-foreground py-4 px-4 shadow-sm">
        <h1 className="text-center text-lg font-bold">المحاسبة اليومية</h1>
      </header>

      <main className="mx-auto mt-6 max-w-2xl space-y-4 px-4">
        <p className="text-sm text-muted-foreground">
          تاريخ الحسابات <time dateTime={selectedDate} dir="ltr">{displayDate}</time>
        </p>

        {categories.some(({ storageFailed }) => storageFailed) && (
          <p role="alert" className="text-sm text-destructive">
            تعذّر الوصول إلى التخزين المحلي أو حفظ التغييرات. قد تفقد التغييرات عند إغلاق الصفحة.
          </p>
        )}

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

        {isMobile ? (
          <Drawer open={calendarOpen} onOpenChange={setCalendarOpen}>
            <DrawerTrigger asChild>{reportButton}</DrawerTrigger>
            <DrawerContent className="rounded-t-[28px] border-none bg-white px-3 pb-6">
              <DrawerHeader className="pb-2 text-center">
                <DrawerTitle>اختيار التاريخ</DrawerTitle>
                <DrawerDescription>اختر التاريخ لفتح تقرير اليوم السابق في واتساب.</DrawerDescription>
              </DrawerHeader>
              <div className="mx-auto">{calendarNode}</div>
            </DrawerContent>
          </Drawer>
        ) : (
          <Dialog open={calendarOpen} onOpenChange={setCalendarOpen}>
            <DialogTrigger asChild>{reportButton}</DialogTrigger>
            <DialogContent className="w-[calc(100%_-_2rem)] max-w-md rounded-[28px] border-none bg-white p-4">
              <DialogHeader className="space-y-1 text-center sm:text-center">
                <DialogTitle>اختيار التاريخ</DialogTitle>
                <DialogDescription>اختر التاريخ لفتح تقرير اليوم السابق في واتساب.</DialogDescription>
              </DialogHeader>
              <div className="mx-auto">{calendarNode}</div>
            </DialogContent>
          </Dialog>
        )}
      </main>
    </div>
  );
};

export default Index;
