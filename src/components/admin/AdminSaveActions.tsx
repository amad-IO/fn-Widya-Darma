type AdminSaveActionsProps = {
  pendingCount: number;
  isSaving: boolean;
  disabled?: boolean;
  onSave: () => void;
  onDiscard: () => void;
};

export default function AdminSaveActions({
  pendingCount,
  isSaving,
  disabled,
  onSave,
  onDiscard,
}: AdminSaveActionsProps) {
  const hasChanges = pendingCount > 0;

  return (
    <div className="mt-2 flex shrink-0 flex-wrap items-center gap-2 border-t border-slate-200 px-2 pt-3 lg:flex-col lg:items-stretch">
      <p aria-live="polite" className={`w-full text-xs ${hasChanges ? "font-medium text-amber-800" : "text-slate-600"}`}>
        {hasChanges ? `${pendingCount} isian belum disimpan` : "Semua perubahan tersimpan"}
      </p>
      <button
        type="button"
        disabled={disabled || isSaving || !hasChanges}
        onClick={onSave}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
      >
        {isSaving ? "Menyimpan…" : "Simpan perubahan"}
      </button>
      {hasChanges && (
        <button
          type="button"
          disabled={disabled || isSaving}
          onClick={onDiscard}
          className="rounded-lg px-2 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          Buang perubahan
        </button>
      )}
    </div>
  );
}
