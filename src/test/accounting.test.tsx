import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Index from "@/pages/Index";

const storageKey = "accounting_cash";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  localStorage.clear();
});

it("sends the displayed amounts with yesterday’s date", () => {
  const previousEntry = { date: "06/12/2026", amount: 25 };
  localStorage.setItem(storageKey, JSON.stringify([previousEntry]));

  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 7, 12));
  const openWhatsApp = vi.spyOn(window, "open").mockImplementation(() => null);

  const page = render(<Index />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent))
    .toEqual(["مشتريات", "نقدي", "رصيد", "دخان", "مبيعات"]);
  const cashInput = screen.getByLabelText("مبلغ نقدي");
  fireEvent.change(cashInput, { target: { value: "1234.125" } });
  fireEvent.blur(cashInput);
  const newEntry = { date: "07/12/2026", amount: 1234.125 };
  expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual([previousEntry, newEntry]);
  expect(cashInput).toHaveValue(null);
  expect(screen.getAllByText("١٢٣٤٫١٢٥")).toHaveLength(2);
  expect(screen.queryByRole("button", { name: "إضافة" })).not.toBeInTheDocument();

  page.unmount();
  render(<Index />);
  fireEvent.click(screen.getByRole("button", { name: "إرسال التقرير واتساب" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  const href = openWhatsApp.mock.lastCall?.[0];
  if (typeof href !== "string") throw new Error("Expected a WhatsApp report URL");
  expect(new URL(href).searchParams.get("text")?.split("\n")).toEqual([
    "06/12/2026",
    "مشتريات".padEnd(24) + "0",
    "نقدي".padEnd(24) + "1234.125",
    "رصيد".padEnd(24) + "0",
    "دخان".padEnd(24) + "0",
    "0".padEnd(24) + "مبيعات",
  ]);

  expect(screen.queryByRole("button", { name: "حذف مبلغ 25 من نقدي" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "حذف مبلغ 1234.125 من نقدي" }));
  expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual([previousEntry]);
});

it("uses the date at the time of sending across a year boundary", () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
  const openWhatsApp = vi.spyOn(window, "open").mockImplementation(() => null);
  render(<Index />);

  vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
  fireEvent.click(screen.getByRole("button", { name: "إرسال التقرير واتساب" }));

  expect(openWhatsApp).toHaveBeenCalledWith(
    expect.stringContaining("text=31%2F12%2F2026"),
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
  act(() => cashInput.focus());
  fireEvent.keyDown(cashInput, { key: "Enter" });
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "حذف مبلغ 18 من نقدي" })).toBeInTheDocument();
});
