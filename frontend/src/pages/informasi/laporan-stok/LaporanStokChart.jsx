const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 3,
  }).format(Number(value || 0));

export default function MovementChart({ data = [] }) {
  const maxValue = Math.max(
    50,
    ...data.flatMap((item) => [
      Number(item.incoming || 0),
      Number(item.outgoing || 0),
    ]),
  );

  const gridValues = [
    maxValue,
    maxValue * 0.75,
    maxValue * 0.5,
    maxValue * 0.25,
    0,
  ];

  return (
    <div className="mt-5">
      <div className="flex items-center justify-end gap-5 text-xs text-default">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
          Stok Masuk
        </span>

        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
          Stok Keluar
        </span>
      </div>

      {data.length > 0 ? (
        <div className="mt-4 flex min-h-[230px]">
          <div className="flex w-8 shrink-0 flex-col justify-between pb-7 text-right text-[10px] text-default">
            {gridValues.map((value, index) => (
              <span key={index}>{formatNumber(Math.round(value))}</span>
            ))}
          </div>

          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between">
              {gridValues.map((value, index) => (
                <div key={index} className="border-t border-gray-100" />
              ))}
            </div>

            <div className="relative flex h-full items-end justify-around gap-2 border-b border-gray-200 px-2">
              {data.map((item) => (
                <div
                  key={item.label}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                >
                  <div className="flex h-[calc(100%-28px)] w-full items-end justify-center gap-1 sm:gap-2">
                    <div className="relative flex h-full w-5 max-w-[30%] items-end justify-center sm:w-7">
                      <div
                        className="relative flex w-full justify-center rounded-t bg-green-600 transition-all"
                        style={{
                          height: `${(Number(item.incoming || 0) / maxValue) * 100}%`,
                          minHeight: Number(item.incoming) > 0 ? "3px" : "0",
                        }}
                      >
                        {Number(item.incoming) > 0 && (
                          <span className="absolute -top-4 text-[9px] font-medium text-heading sm:text-[10px]">
                            {formatNumber(item.incoming)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="relative flex h-full w-5 max-w-[30%] items-end justify-center sm:w-7">
                      <div
                        className="relative flex w-full justify-center rounded-t bg-primary transition-all"
                        style={{
                          height: `${(Number(item.outgoing || 0) / maxValue) * 100}%`,
                          minHeight: Number(item.outgoing) > 0 ? "3px" : "0",
                        }}
                      >
                        {Number(item.outgoing) > 0 && (
                          <span className="absolute -top-4 text-[9px] font-medium text-heading sm:text-[10px]">
                            {formatNumber(item.outgoing)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className="mt-2 pb-1 text-center text-[9px] text-default sm:text-[10px]">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[200px] items-center justify-center text-sm text-default">
          Belum ada data grafik untuk periode ini.
        </div>
      )}
    </div>
  );
}
