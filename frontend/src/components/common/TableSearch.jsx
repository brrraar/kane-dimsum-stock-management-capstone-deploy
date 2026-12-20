function TableSearch({
  value,
  onChange,
  onSearch,
  onReset,
  placeholder = "Cari data...",
  loading = false,
  canReset,
  actions,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch?.();
  };

  return (
    <div className="mb-6 flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <form onSubmit={handleSubmit} className="flex w-full gap-2 sm:w-auto">
        <input
          type="search"
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder={placeholder}
          className="h-10 min-w-0 flex-1 rounded-lg border border-app-border bg-app-card px-4 text-sm text-default outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary-light sm:w-60"
        />

        <button
          type="submit"
          disabled={loading}
          className="h-10 rounded-lg bg-primary px-5 text-sm font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cari
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={canReset === undefined ? !value : !canReset}
          className="h-10 rounded-lg border border-app-border bg-app-card px-5 text-sm font-medium text-default transition hover:bg-app-bg disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset
        </button>
      </form>

      {actions && (
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      )}
    </div>
  );
}

export default TableSearch;
