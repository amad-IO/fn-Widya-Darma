export default function AdminSectionTitle({ children }: { children: string }) {
  return (
    <h2 className="w-full shrink-0 rounded-2xl bg-gradient-to-r from-[#07528c] via-[#0b639f] to-[#07528c] px-5 py-3.5 text-center text-sm font-bold tracking-wide text-white shadow-sm">
      {children}
    </h2>
  );
}
