function TablePagination({
  currentPage,
  totalPages,
  rowsPerPage,
  totalItems,
  onPageChange,
  onRowsPerPageChange,
  itemLabel = "data",
  pageLabel = "Halaman",
  rowsOptions = [10, 20, 30, 40, 50, "all"],
}) {
  const isAll = rowsPerPage === "all";
  const numericRowsPerPage = Number(rowsPerPage);

  const startItem =
    totalItems === 0
      ? 0
      : isAll
        ? 1
        : (currentPage - 1) * numericRowsPerPage + 1;

  const endItem = isAll
    ? totalItems
    : Math.min(currentPage * numericRowsPerPage, totalItems);

  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-4 sm:flex-row">
      <p className="text-xs text-default">
        Menampilkan {startItem} - {endItem} dari {totalItems} {itemLabel}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={rowsPerPage}
          onChange={(event) => {
            const value = event.target.value;

            onRowsPerPageChange?.(value === "all" ? "all" : Number(value));
          }}
          className="h-9 rounded-md border border-app-border bg-app-card px-2 text-xs text-default outline-none focus:border-primary"
          aria-label="Jumlah baris per halaman"
        >
          {rowsOptions.map((number) => (
            <option key={number} value={number}>
              {number === "all" ? "All" : number}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange?.(Math.max(1, currentPage - 1))}
          className="h-9 rounded-md border border-app-border px-3 text-sm text-default transition hover:bg-primary-light hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Halaman sebelumnya"
        >
          ‹
        </button>

        <span className="px-2 text-xs text-default">
          {pageLabel} {currentPage} dari {totalPages}
        </span>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange?.(Math.min(totalPages, currentPage + 1))}
          className="h-9 rounded-md border border-app-border px-3 text-sm text-default transition hover:bg-primary-light hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Halaman berikutnya"
        >
          ›
        </button>
      </div>
    </div>
  );
}

export default TablePagination;
