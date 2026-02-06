"use client";

import { useMemo, useState } from "react";

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [items, setItems] = useState([
    {
      id: "course-basic",
      name: "Starter Course",
      description: "Basics of Stripe checkout",
      amount: 1999,
      selected: true,
      quantity: 1,
    },
    {
      id: "course-pro",
      name: "Pro Course",
      description: "Webhooks + receipts",
      amount: 4999,
      selected: false,
      quantity: 1,
    },
    {
      id: "mentor-session",
      name: "Mentor Session",
      description: "30 minute review call",
      amount: 2999,
      selected: false,
      quantity: 1,
    },
  ]);

  const selectedItems = useMemo(
    () => items.filter((item) => item.selected && item.quantity > 0),
    [items]
  );

  const totalAmount = useMemo(() => {
    return selectedItems.reduce(
      (sum, item) => sum + item.amount * item.quantity,
      0
    );
  }, [selectedItems]);

  const startCheckout = async () => {
    setIsLoading(true);
    setError("");

    try {
      if (selectedItems.length === 0) {
        throw new Error("Select at least one item.");
      }

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: selectedItems.map((item) => ({
            id: item.id,
            name: item.name,
            description: item.description,
            amount: item.amount,
            quantity: item.quantity,
          })),
          currency: "usd",
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Failed to create checkout session.");
      }

      const data = (await response.json()) as { url?: string };
      if (!data.url) {
        throw new Error("Stripe checkout URL missing.");
      }

      window.location.href = data.url;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans text-zinc-900">
      <main className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white px-8 py-10 shadow-sm">
        <div className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold">Stripe Practice Checkout</h1>
          <p className="text-sm text-zinc-600">
            Click the button to create a Stripe Checkout Session. After payment,
            the Node.js webhook writes a JSON line into a local txt file.
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-6">
          <div className="rounded-xl border border-zinc-200">
            <div className="border-b border-zinc-200 px-4 py-3 text-sm font-semibold text-zinc-700">
              Select items
            </div>
            <div className="divide-y divide-zinc-100">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <label className="flex items-start gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={item.selected}
                      onChange={(event) => {
                        const checked = event.target.checked;
                        setItems((prev) =>
                          prev.map((entry) =>
                            entry.id === item.id
                              ? { ...entry, selected: checked }
                              : entry
                          )
                        );
                      }}
                      className="mt-1 h-4 w-4 accent-black"
                    />
                    <span>
                      <span className="block font-semibold">{item.name}</span>
                      <span className="block text-xs text-zinc-500">
                        {item.description}
                      </span>
                    </span>
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-zinc-700">
                      ${(item.amount / 100).toFixed(2)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setItems((prev) =>
                            prev.map((entry) =>
                              entry.id === item.id
                                ? {
                                    ...entry,
                                    quantity: Math.max(1, entry.quantity - 1),
                                  }
                                : entry
                            )
                          )
                        }
                        className="h-8 w-8 rounded-full border border-zinc-200 text-base font-semibold text-zinc-700 hover:bg-zinc-100"
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-sm font-medium text-zinc-800">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setItems((prev) =>
                            prev.map((entry) =>
                              entry.id === item.id
                                ? { ...entry, quantity: entry.quantity + 1 }
                                : entry
                            )
                          )
                        }
                        className="h-8 w-8 rounded-full border border-zinc-200 text-base font-semibold text-zinc-700 hover:bg-zinc-100"
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm">
            <span className="font-semibold text-zinc-700">Total</span>
            <span className="text-base font-semibold text-zinc-900">
              ${(totalAmount / 100).toFixed(2)}
            </span>
          </div>
          <button
            type="button"
            onClick={startCheckout}
            disabled={isLoading || totalAmount === 0}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-black px-6 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading
              ? "Redirecting..."
              : `Pay $${(totalAmount / 100).toFixed(2)}`}
          </button>
          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}
          <p className="text-xs text-zinc-500">
            Saved payments: `data/payments.txt` (Node.js webhook)
          </p>
        </div>
      </main>
    </div>
  );
}
