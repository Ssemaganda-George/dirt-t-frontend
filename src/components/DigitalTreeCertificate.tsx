import React, { useEffect, useState } from "react";
import QRCode from 'qrcode';
import { MapPin, Calendar, Leaf, Download, Share2, ShieldCheck } from 'lucide-react';

export interface TreeCertificateProps {
  treeId?: string;
  species?: string;
  commonName?: string;
  planterName?: string;
  organization?: string;
  locationName?: string;
  coordinates?: string;
  plantedDate?: string;
  co2OffsetKg?: number;
  status?: 'Verified • Thriving' | 'Newly Planted' | 'Monitored';
  onDownload?: () => void;
  onShare?: () => void;
}

export const DigitalTreeCertificate: React.FC<TreeCertificateProps> = ({
  treeId = 'DT-2026-004',
  species = 'Markhamia lutea',
  commonName = 'Nile Tulip Tree',
  planterName = 'George, Angel, Sharon, Twine',
  organization = 'DirtTrails Conservation Initiative',
  locationName = 'Mabira Central Forest Reserve, Uganda',
  coordinates = '0.3912° N, 33.0145° E',
  plantedDate = 'October 14, 2026',
  co2OffsetKg = 24.2,
  status = 'Verified • Thriving',
  onDownload,
  onShare,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    const data = `https://dirttrails.com/tree/${treeId}`;
    QRCode.toDataURL(data, { width: 120, margin: 1, color: { dark: '#166534', light: '#ffffff' } })
      .then((url: string) => setQrDataUrl(url))
      .catch(() => {});
  }, [treeId]);

  const handleDownload = () => {
    if (onDownload) { onDownload(); return; }
    const el = document.getElementById('cert-card');
    if (!el) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Tree Certificate - ${treeId}</title><script src="https://cdn.tailwindcss.com"></script><style>body{margin:0;padding:20px;background:#f8fafc;} .cert{max-width:400px;margin:0 auto;}</style></head><body><div class="cert">${el.outerHTML}</div><script>window.onload=function(){window.print();}</script></body></html>`);
    printWindow.document.close();
  };

  const handleShare = async () => {
    if (onShare) { onShare(); return; }
    const shareData = {
      title: `Tree Certificate - ${species}`,
      text: `I planted a ${species} (Tree ID: ${treeId}) with DirtTrails! ${co2OffsetKg} kg CO₂ absorbed.`,
      url: `https://dirttrails.com/tree/${treeId}`,
    };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch {}
    } else {
      navigator.clipboard.writeText(shareData.url);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div id="cert-card" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:shadow-md overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
            <Leaf className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-wider text-slate-900 uppercase">
              DirtTrails <span className="text-emerald-700">.</span>
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              Verified Conservation Ledger
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          {status}
        </span>
      </div>
      <div className="p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold tracking-widest text-emerald-700 uppercase">
              Certificate of Geotagged Impact
            </span>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-slate-900 italic">
              {species}
            </h3>
            <p className="text-xs text-slate-500">{commonName}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-right">
            <span className="block text-[10px] font-medium tracking-wider text-slate-400 uppercase">
              Tree ID
            </span>
            <span className="font-mono text-xs font-bold text-slate-800">
              {treeId}
            </span>
          </div>
        </div>
        <div className="mb-5 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
          <p className="text-[11px] font-medium text-slate-500">
            Planted & Sponsored By
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">
            {planterName}
          </p>
          <p className="text-xs text-slate-500">{organization}</p>
        </div>
        <div className="mb-6 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-slate-100 p-3">
            <div className="flex items-center gap-1.5 text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-emerald-700" />
              <span className="font-medium">GPS Coordinates</span>
            </div>
            <p className="mt-1 font-mono text-xs font-semibold text-slate-800">
              {coordinates}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {locationName}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 p-3">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-emerald-700" />
              <span className="font-medium">Planted & Impact</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-800">
              {plantedDate}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
              ~{co2OffsetKg} kg CO₂ absorbed
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-white p-3.5">
          <div className="flex items-center gap-3">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="QR Code" className="h-14 w-14 shrink-0 rounded-lg border border-slate-200" />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800">
                <span className="text-xs">QR</span>
              </div>
            )}
            <div>
              <div className="flex items-center gap-1 text-xs font-semibold text-slate-900">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                <span>Ranger Field Audited</span>
              </div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                Scan QR to inspect live satellite pin, ranger growth logs, and biodiversity notes.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-3">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
        >
          <Download className="h-3.5 w-3.5" />
          Download PDF
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share
        </button>
      </div>
    </div>
  );
};

export default DigitalTreeCertificate;
