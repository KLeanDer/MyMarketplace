import { Filter, X } from "lucide-react";

export default function FiltersButton({ open, setOpen }) {
  return (
    <button
      onClick={() => setOpen(!open)}
      className="flex items-center gap-2 border border-neutral-300 px-3 py-2 rounded-lg text-sm bg-white hover:bg-neutral-100 transition sm:hidden"
    >
      {open ? <X size={16} /> : <Filter size={16} />}
      {open ? "Закрити фільтри" : "Фільтри"}
    </button>
  );
}
