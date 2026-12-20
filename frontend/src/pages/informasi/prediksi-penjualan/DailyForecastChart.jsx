import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value) || 0);

export default function DailyForecastChart({ predictions = [] }) {
  const chartData = predictions.map((item) => {
    const date = new Date(`${item.date}T00:00:00`);

    return {
      date: item.date,
      label: date.toLocaleDateString("id-ID", {
        day: "2-digit",
      }),
      month: date.toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric",
      }),
      quantity: Number(item.quantity) || 0,
    };
  });

  if (!chartData.length) {
    return (
      <div className="flex h-full min-h-[210px] items-center justify-center text-xs text-gray-400">
        Data prediksi harian belum tersedia.
      </div>
    );
  }

  const highestValue = Math.max(...chartData.map((item) => item.quantity));

  const firstDate = new Date(`${chartData[0].date}T00:00:00`);

  const monthLabel = firstDate.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="h-full min-h-[210px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 25,
            right: 8,
            left: -12,
            bottom: 25,
          }}
          barCategoryGap="30%"
        >
          <CartesianGrid
            vertical={false}
            stroke="#EEEAE7"
            strokeDasharray="3 3"
          />

          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: "#77716E" }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
            minTickGap={8}
            label={{
              value: `Tanggal Prediksi ${monthLabel}`,
              position: "insideBottom",
              offset: -15,
              fontSize: 9,
              fill: "#77716E",
            }}
          />

          <YAxis
            tick={{ fontSize: 9, fill: "#77716E" }}
            axisLine={false}
            tickLine={false}
            width={38}
            domain={[0, "auto"]}
            tickFormatter={formatNumber}
          />

          <Tooltip
            cursor={{ fill: "#F8F3F2" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;

              const item = payload[0].payload;

              return (
                <div className="rounded-lg border border-gray-100 bg-white px-3 py-2 shadow-lg">
                  <p className="text-xs text-gray-500">
                    {new Date(`${item.date}T00:00:00`).toLocaleDateString(
                      "id-ID",
                      {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  </p>

                  <p className="mt-1 text-sm font-bold text-[#781D27]">
                    {formatNumber(item.quantity)} pcs
                  </p>
                </div>
              );
            }}
          />

          <Bar
            dataKey="quantity"
            name="Prediksi Penjualan"
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
          >
            <LabelList
              dataKey="quantity"
              position="top"
              formatter={formatNumber}
              style={{
                fontSize: 10,
                fill: "#51494A",
                fontWeight: 500,
              }}
            />

            {chartData.map((item) => (
              <Cell
                key={item.date}
                fill={item.quantity === highestValue ? "#A00000" : "#D9AEB1"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
