import { useEffect, useRef, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import api from "../../services/api";

export default function RevenueReport() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef(null);

  useEffect(() => {
    api.get("/admin/reports/revenue").then((res) => setData(res.data.data ?? res.data)).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  const cetakPdf = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save("laporan-pendapatan.pdf");
    } catch (e) {
      window.print();
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <p className="font-serif italic text-ink/60">Memuat...</p>;
  if (!data) return <p className="font-serif text-brick">Gagal memuat laporan.</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-display text-3xl font-black">Laporan Pendapatan</h1>
        <button onClick={cetakPdf} disabled={exporting} className="bg-ink text-paper px-4 py-2 font-mono text-sm uppercase hover:bg-brick no-print disabled:opacity-60">
          {exporting ? "Membuat PDF..." : "Cetak Laporan (PDF)"}
        </button>
      </div>
      <div ref={reportRef}>
      <div className="border border-ink/20 bg-cream p-4 mb-6">
        <div className="text-xs font-mono uppercase text-ink/50">Total Tiket Lunas (qty)</div>
        <div className="font-display text-3xl font-black">{data.total_paid_tickets ?? 0}</div>
      </div>
      <div className="border border-ink/20">
        <table className="w-full koran-table text-sm">
          <thead>
            <tr className="text-left">
              <th className="p-2 font-mono text-xs uppercase">Event</th>
              <th className="p-2 font-mono text-xs uppercase">Total Tiket</th>
              <th className="p-2 font-mono text-xs uppercase">Total Qty</th>
              <th className="p-2 font-mono text-xs uppercase">Lunas</th>
            </tr>
          </thead>
          <tbody>
            {(data.by_event || []).map((r, i) => (
              <tr key={i}>
                <td className="p-2 font-serif">{r.event?.title ?? r.event_id}</td>
                <td className="p-2 font-mono text-xs">{r.total_tiket}</td>
                <td className="p-2 font-mono text-xs">{r.total_qty}</td>
                <td className="p-2 font-mono text-xs">{r.paid}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
}