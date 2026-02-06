export default function SuccessPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans text-zinc-900">
      <main className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white px-8 py-10 shadow-sm">
        <h1 className="text-2xl font-semibold">Payment successful</h1>
        <p className="mt-3 text-sm text-zinc-600">
          Thanks for testing! The webhook should log this payment in
          `data/payments.txt`.
        </p>
        <a
          href="/"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-black px-5 text-sm font-semibold text-white"
        >
          Back to home
        </a>
      </main>
    </div>
  );
}
