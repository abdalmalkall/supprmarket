import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Index from "@/pages/Index";

const storageKey = "accounting_cash";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  localStorage.clear();
});

it("reports the previous day while retaining and deleting entries by the selected date", () => {
  const previousEntry = { date: "06/12/2026", amount: 25 };
  localStorage.setItem(storageKey, JSON.stringify([previousEntry]));

  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 7, 12));
  const openWhatsApp = vi.spyOn(window, "open").mockImplementation(() => null);

  const selectDate = (value: string) => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "إرسال التقرير واتساب" }));
    fireEvent.click(screen.getByRole("gridcell", { name: value }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  };

  const page = render(<Index />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent))
    .toEqual(["مشتريات", "نقدي", "رصيد", "دخان", "مبيعات"]);
  selectDate("7");
  const cashInput = screen.getByLabelText("مبلغ نقدي");
  fireEvent.change(cashInput, { target: { value: "15.125" } });
  fireEvent.submit(cashInput.closest("form")!);
  const newEntry = { date: "07/12/2026", amount: 15.125 };
  expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual([previousEntry, newEntry]);

  page.unmount();
  render(<Index />);
  selectDate("7");
  const href = openWhatsApp.mock.lastCall?.[0];
  if (typeof href !== "string") throw new Error("Expected a WhatsApp report URL");
  expect(new URL(href).searchParams.get("text")?.split("\n")).toEqual([
    "06/12/2026",
    "مشتريات".padEnd(24) + "0",
    "نقدي".padEnd(24) + "25",
    "رصيد".padEnd(24) + "0",
    "دخان".padEnd(24) + "0",
    "0".padEnd(24) + "مبيعات",
  ]);

  selectDate("6");
  expect(screen.getByRole("button", { name: "حذف مبلغ 25 من نقدي" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "حذف مبلغ 15.125 من نقدي" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "حذف مبلغ 25 من نقدي" }));
  expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual([newEntry]);
});

it("opens the WhatsApp report from the mobile calendar", () => {
  vi.stubGlobal("innerWidth", 390);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 7, 12));
  const openWhatsApp = vi.spyOn(window, "open").mockImplementation(() => null);
  render(<Index />);

  fireEvent.click(screen.getByRole("button", { name: "إرسال التقرير واتساب" }));
  const drawer = screen.getByRole("dialog");
  expect(drawer).toHaveAttribute("data-vaul-drawer");
  fireEvent.click(screen.getByRole("gridcell", { name: "7" }));

  expect(drawer).toHaveAttribute("data-state", "closed");
  expect(openWhatsApp).toHaveBeenCalledWith(
    expect.stringContaining("text=06%2F12%2F2026"),
    "_blank",
    "noopener,noreferrer",
  );
});

it("leaves malformed stored data intact when opening the page", () => {
  localStorage.setItem(storageKey, "null");
  render(<Index />);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(localStorage.getItem(storageKey)).toBe("null");
});

it("shows a warning when a change cannot be saved", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Storage full", "QuotaExceededError");
  });
  render(<Index />);
  const cashInput = screen.getByLabelText("مبلغ نقدي");
  fireEvent.change(cashInput, { target: { value: "18" } });
  fireEvent.submit(cashInput.closest("form")!);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "حذف مبلغ 18 من نقدي" })).toBeInTheDocument();
});
