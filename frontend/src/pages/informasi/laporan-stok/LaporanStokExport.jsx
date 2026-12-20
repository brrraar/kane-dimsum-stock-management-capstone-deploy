import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx-js-style";

const monthOptions = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 3,
  }).format(Number(value || 0));

const getMaterialName = (item) => item.material || item.materialName || "-";

const getTransactionId = (item) => item.id || item.transactionId || "-";

const getPeriod = (month, year) => `${monthOptions[month - 1]} ${year}`;

const getFileName = (extension, month, year) =>
  `Laporan-Stok-Kane-Dimsum-${month}-${year}.${extension}`;

export function exportReportPDF({ transactions, summary, appliedPeriod }) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const red = [153, 27, 27];
  const dark = [45, 45, 45];
  const muted = [110, 110, 110];
  const light = [248, 248, 248];

  const period = getPeriod(appliedPeriod.month, appliedPeriod.year);

  const printedAt = new Date().toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const drawHeader = () => {
    doc.setFillColor(...red);
    doc.rect(0, 0, pageWidth, 43, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(23);
    doc.text("KANE", 15, 17);

    doc.setFontSize(10);
    doc.text("D I M S U M", 15, 24);

    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.5);
    doc.line(15, 29, 39, 29);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("STOCK MANAGEMENT SYSTEM", 15, 35);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.text("LAPORAN STOK BULANAN", pageWidth - 15, 17, {
      align: "right",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Periode: ${period}`, pageWidth - 15, 25, {
      align: "right",
    });

    doc.setFontSize(8);
    doc.text(`Dicetak: ${printedAt}`, pageWidth - 15, 33, {
      align: "right",
    });
  };

  drawHeader();

  doc.setTextColor(...dark);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("RINGKASAN LAPORAN", 15, 54);

  const cards = [
    {
      label: "TOTAL STOK MASUK",
      value: formatNumber(summary.incoming),
      color: [22, 101, 52],
    },
    {
      label: "TOTAL STOK KELUAR",
      value: formatNumber(summary.outgoing),
      color: [153, 27, 27],
    },
    {
      label: "PENYESUAIAN",
      value: formatNumber(summary.adjustment),
      color: [180, 83, 9],
    },
    {
      label: "JENIS BAHAN",
      value: String(summary.totalMaterials),
      color: [29, 78, 216],
    },
    {
      label: "STOK MENIPIS",
      value: String(summary.lowStock),
      color: [161, 98, 7],
    },
  ];

  const gap = 5;
  const margin = 15;
  const cardWidth =
    (pageWidth - margin * 2 - gap * (cards.length - 1)) / cards.length;

  cards.forEach((card, index) => {
    const x = margin + index * (cardWidth + gap);

    doc.setFillColor(...light);
    doc.setDrawColor(225, 225, 225);
    doc.roundedRect(x, 60, cardWidth, 25, 2, 2, "FD");

    doc.setTextColor(...muted);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.text(card.label, x + 4, 67);

    doc.setTextColor(...card.color);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(card.value, x + 4, 79);
  });

  doc.setTextColor(...dark);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("DETAIL TRANSAKSI", 15, 99);

  const tableRows = transactions.map((item, index) => [
    index + 1,
    getTransactionId(item),
    item.date || "-",
    item.time || "-",
    item.materialCode || "-",
    getMaterialName(item),
    item.type || "-",
    formatNumber(item.quantity),
    item.unit || "-",
  ]);

  autoTable(doc, {
    startY: 104,
    margin: {
      left: 15,
      right: 15,
      bottom: 17,
    },
    head: [
      [
        "No",
        "ID TRANSAKSI",
        "TANGGAL",
        "WAKTU",
        "KODE BAHAN",
        "NAMA BAHAN",
        "JENIS",
        "JUMLAH",
        "SATUAN",
      ],
    ],
    body: tableRows,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 3,
      textColor: dark,
      lineColor: [225, 225, 225],
      lineWidth: 0.2,
      valign: "middle",
    },
    headStyles: {
      fillColor: red,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      fontSize: 8,
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250],
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 10 },
      1: { cellWidth: 29 },
      2: { cellWidth: 25 },
      3: { cellWidth: 20 },
      4: { cellWidth: 25 },
      5: { cellWidth: "auto" },
      6: { halign: "center", cellWidth: 25 },
      7: { halign: "right", cellWidth: 20 },
      8: { halign: "center", cellWidth: 18 },
    },
    didDrawPage: () => {
      if (doc.internal.getNumberOfPages() > 1) {
        doc.setFillColor(...red);
        doc.rect(0, 0, pageWidth, 8, "F");
      }

      const pageNumber = doc.internal.getCurrentPageInfo().pageNumber;
      const totalPages = doc.internal.getNumberOfPages();

      doc.setDrawColor(220, 220, 220);
      doc.line(15, pageHeight - 12, pageWidth - 15, pageHeight - 12);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...muted);

      doc.text("KANE DIMSUM | Laporan Stok", 15, pageHeight - 7);

      doc.text(
        `Halaman ${pageNumber} dari ${totalPages}`,
        pageWidth - 15,
        pageHeight - 7,
        { align: "right" },
      );
    },
  });

  doc.save(getFileName("pdf", appliedPeriod.month, appliedPeriod.year));
}

export function exportReportExcel({ transactions, summary, appliedPeriod }) {
  const workbook = XLSX.utils.book_new();

  const red = "991B1B";
  const darkRed = "7F1D1D";
  const white = "FFFFFF";
  const dark = "333333";
  const borderColor = "D1D5DB";
  const alternate = "F9FAFB";

  const thinBorder = {
    top: { style: "thin", color: { rgb: borderColor } },
    bottom: { style: "thin", color: { rgb: borderColor } },
    left: { style: "thin", color: { rgb: borderColor } },
    right: { style: "thin", color: { rgb: borderColor } },
  };

  const titleStyle = {
    font: {
      name: "Arial",
      bold: true,
      sz: 20,
      color: { rgb: red },
    },
    alignment: {
      horizontal: "center",
      vertical: "center",
    },
  };

  const subtitleStyle = {
    font: {
      name: "Arial",
      bold: true,
      sz: 12,
      color: { rgb: dark },
    },
    alignment: {
      horizontal: "center",
      vertical: "center",
    },
  };

  const headerStyle = {
    fill: {
      patternType: "solid",
      fgColor: { rgb: red },
    },
    font: {
      name: "Arial",
      bold: true,
      sz: 10,
      color: { rgb: white },
    },
    alignment: {
      horizontal: "center",
      vertical: "center",
      wrapText: true,
    },
    border: thinBorder,
  };

  const bodyStyle = {
    font: {
      name: "Arial",
      sz: 10,
      color: { rgb: dark },
    },
    alignment: {
      vertical: "center",
    },
    border: thinBorder,
  };

  const alternateBodyStyle = {
    ...bodyStyle,
    fill: {
      patternType: "solid",
      fgColor: { rgb: alternate },
    },
  };

  const labelStyle = {
    ...bodyStyle,
    font: {
      name: "Arial",
      bold: true,
      sz: 10,
      color: { rgb: dark },
    },
    fill: {
      patternType: "solid",
      fgColor: { rgb: "F3F4F6" },
    },
  };

  const valueStyle = {
    ...bodyStyle,
    alignment: {
      horizontal: "right",
      vertical: "center",
    },
  };

  const styleRange = (worksheet, startRow, endRow, startCol, endCol, style) => {
    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const address = XLSX.utils.encode_cell({
          r: row,
          c: col,
        });

        if (worksheet[address]) {
          worksheet[address].s = style;
        }
      }
    }
  };

  // SHEET RINGKASAN

  const period = getPeriod(appliedPeriod.month, appliedPeriod.year);

  const summaryData = [
    ["KANE DIMSUM", ""],
    ["LAPORAN STOK BULANAN", ""],
    [`Periode: ${period}`, ""],
    ["", ""],
    ["KETERANGAN", "JUMLAH"],
    ["Total Stok Masuk", Number(summary.incoming || 0)],
    ["Total Stok Keluar", Number(summary.outgoing || 0)],
    ["Total Penyesuaian", Number(summary.adjustment || 0)],
    ["Total Jenis Bahan", Number(summary.totalMaterials || 0)],
    ["Stok Menipis", Number(summary.lowStock || 0)],
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);

  summarySheet["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 1 } },
  ];

  summarySheet["!cols"] = [{ wch: 34 }, { wch: 22 }];

  summarySheet["!rows"] = [
    { hpt: 32 },
    { hpt: 24 },
    { hpt: 22 },
    { hpt: 10 },
    { hpt: 28 },
    { hpt: 23 },
    { hpt: 23 },
    { hpt: 23 },
    { hpt: 23 },
    { hpt: 23 },
  ];

  summarySheet["A1"].s = titleStyle;
  summarySheet["A2"].s = subtitleStyle;

  summarySheet["A3"].s = {
    font: {
      name: "Arial",
      italic: true,
      sz: 10,
      color: { rgb: "666666" },
    },
    alignment: { horizontal: "center" },
  };

  styleRange(summarySheet, 4, 4, 0, 1, headerStyle);

  styleRange(summarySheet, 5, 9, 0, 0, labelStyle);
  styleRange(summarySheet, 5, 9, 1, 1, valueStyle);

  for (let row = 5; row <= 9; row++) {
    const address = XLSX.utils.encode_cell({
      r: row,
      c: 1,
    });

    if (summarySheet[address]) {
      summarySheet[address].z = "#,##0.###";
    }
  }

  XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");

  // SHEET DETAIL TRANSAKSI

  const transactionHeader = [
    "No",
    "ID Transaksi",
    "Tanggal",
    "Waktu",
    "Kode Bahan",
    "Nama Bahan",
    "Jenis Transaksi",
    "Jumlah",
    "Satuan",
    "Batch",
    "Pegawai",
    "Catatan",
  ];

  const transactionRows = transactions.map((item, index) => [
    index + 1,
    getTransactionId(item),
    item.date || "-",
    item.time || "-",
    item.materialCode || "-",
    getMaterialName(item),
    item.type || "-",
    Number(item.quantity || 0),
    item.unit || "-",
    item.batch || "-",
    item.userName || "-",
    item.notes || "-",
  ]);

  const transactionData = [
    ["KANE DIMSUM"],
    ["LAPORAN DETAIL TRANSAKSI STOK"],
    [`Periode: ${period}`],
    [],
    transactionHeader,
    ...transactionRows,
  ];

  const transactionSheet = XLSX.utils.aoa_to_sheet(transactionData);

  transactionSheet["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 11 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 11 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 11 } },
  ];

  transactionSheet["!cols"] = [
    { wch: 7 },
    { wch: 20 },
    { wch: 16 },
    { wch: 13 },
    { wch: 16 },
    { wch: 27 },
    { wch: 20 },
    { wch: 14 },
    { wch: 12 },
    { wch: 20 },
    { wch: 22 },
    { wch: 35 },
  ];

  transactionSheet["!rows"] = [
    { hpt: 32 },
    { hpt: 24 },
    { hpt: 22 },
    { hpt: 10 },
    { hpt: 30 },
  ];

  transactionSheet["A1"].s = titleStyle;
  transactionSheet["A2"].s = subtitleStyle;

  transactionSheet["A3"].s = {
    font: {
      name: "Arial",
      italic: true,
      sz: 10,
      color: { rgb: "666666" },
    },
    alignment: { horizontal: "center" },
  };

  const headerRow = 4;
  const firstDataRow = 5;
  const lastDataRow = transactionData.length - 1;

  styleRange(transactionSheet, headerRow, headerRow, 0, 11, headerStyle);

  if (lastDataRow >= firstDataRow) {
    for (let row = firstDataRow; row <= lastDataRow; row++) {
      const style = row % 2 === 0 ? bodyStyle : alternateBodyStyle;

      styleRange(transactionSheet, row, row, 0, 11, style);

      const quantityCell =
        transactionSheet[XLSX.utils.encode_cell({ r: row, c: 7 })];

      if (quantityCell) {
        quantityCell.z = "#,##0.###";
        quantityCell.s = {
          ...style,
          alignment: {
            horizontal: "right",
            vertical: "center",
          },
        };
      }

      transactionSheet["!rows"] = transactionSheet["!rows"] || [];
      transactionSheet["!rows"][row] = { hpt: 22 };
    }
  }

  transactionSheet["!autofilter"] = {
    ref: `A5:L${Math.max(5, transactionData.length)}`,
  };

  XLSX.utils.book_append_sheet(workbook, transactionSheet, "Detail Transaksi");

  XLSX.writeFile(
    workbook,
    getFileName("xlsx", appliedPeriod.month, appliedPeriod.year),
  );
}
