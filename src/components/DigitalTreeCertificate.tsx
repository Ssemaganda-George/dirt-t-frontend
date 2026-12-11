import React, { useEffect, useState } from "react";
import QRCode from 'qrcode';
import { MapPin, Calendar, Download, Share2, ShieldCheck, Users, Globe } from 'lucide-react';

export interface TreeCertificateProps {
  treeId?: string;
  species?: string;
  planterName?: string;
  teamName?: string | null;
  viewType?: 'tree' | 'team';
  coordinates?: string;
  plantedDate?: string;
  co2OffsetKg?: number;
  totalTrees?: number;
  onDownload?: () => void;
  onShare?: () => void;
}

export const DigitalTreeCertificate: React.FC<TreeCertificateProps> = ({
  treeId = 'DT-2026-004',
  species = 'Markhamia lutea',
  planterName = 'Community Planter',
  teamName = undefined,
  viewType = 'tree',
  coordinates = '0.3912° N, 33.0145° E',
  plantedDate = 'October 14, 2026',
  co2OffsetKg = 24.2,
  totalTrees = 1,
  onDownload,
  onShare,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [country, setCountry] = useState<string>('');

  useEffect(() => {
    const data = `${window.location.origin}/conservation/geotagging?tree=${treeId}`;
    QRCode.toDataURL(data, { width: 140, margin: 2, color: { dark: '#166534', light: '#ffffff' } })
      .then((url: string) => setQrDataUrl(url))
      .catch(() => {});
  }, [treeId]);

  useEffect(() => {
    if (!coordinates) return;
    const parts = coordinates.split(',').map((s) => s.trim());
    if (parts.length < 2) return;
    const lat = parseFloat(parts[0]);
    const lng = parseFloat(parts[1]);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return;
    fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`,
      { headers: { 'Accept-Language': 'en', 'User-Agent': 'dirt-trails/1.0' } },
    )
      .then(async (res) => {
        if (!res.ok) return;
        const json = await res.json();
        const c = json?.address?.country || json?.display_name?.split(',').pop()?.trim() || '';
        setCountry(c);
      })
      .catch(() => {});
  }, [coordinates]);

  const formatKg = (kg: number) => {
    if (kg < 1) return `${kg.toFixed(2)} kg`;
    return `${kg.toFixed(1).replace(/\.0$/, '')} kg`;
  };

  const formatAgeText = (plantedOn: string | Date) => {
    const planted = new Date(plantedOn);
    if (Number.isNaN(planted.getTime())) return 'Unknown';
    const diff = Math.max(0, Date.now() - planted.getTime());
    const totalSeconds = Math.floor(diff / 1000);
    if (totalSeconds < 60) return 'Just now';
    const totalMinutes = Math.floor(totalSeconds / 60);
    if (totalMinutes < 60) return `${totalMinutes} min`;
    const totalHours = Math.floor(totalMinutes / 60);
    if (totalHours < 24) return `${totalHours} hr${totalHours > 1 ? 's' : ''}`;
    const totalDays = Math.floor(totalHours / 24);
    const years = Math.floor(totalDays / 365.25);
    const months = Math.floor((totalDays - years * 365.25) / 30.44);
    const days = totalDays - Math.floor(years * 365.25) - Math.floor(months * 30.44);
    if (years > 1) return `${years} yrs ${months} mos`;
    if (years === 1) return `${years} yr ${months} mos`;
    if (months > 0) return `${months} mo${months > 1 ? 's' : ''} ${days} day${days > 1 ? 's' : ''}`;
    return `${days} day${days > 1 ? 's' : ''}`;
  };

  const plantedDaysAgo = () => {
    if (!plantedDate || plantedDate === '—') return null;
    const planted = new Date(plantedDate);
    if (Number.isNaN(planted.getTime())) return null;
    return Math.max(0, (Date.now() - planted.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleDownload = () => {
    if (onDownload) { onDownload(); return; }
    const printable = document.getElementById('printable-certificate');
    const el = document.getElementById('cert-card');
    if (!printable && !el) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const certHTML = printable ? printable.outerHTML : el!.outerHTML;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Certificate - ${treeId}</title><script src="https://cdn.tailwindcss.com"></script><style>@page { size: A4 landscape; margin: 10mm; } body{margin:0;padding:0;background:#fff;} #printable-certificate{max-width:100%;width:210mm;margin:0 auto;box-shadow:none;border:none;} .no-print{display:none !important;} @media print{body{background:#fff;padding:0;} #printable-certificate{box-shadow:none;border:none;max-width:100%;width:210mm;} .no-print{display:none !important;}}</style></head><body><div id="print-wrap">${certHTML}</div><script>window.onload=function(){window.print();}</script></body></html>`);
    printWindow.document.close();
  };

  const handleShare = async () => {
    if (onShare) { onShare(); return; }
    const shareData = {
      title: `Conservation Certificate - ${species}`,
      text: `${planterName} planted a ${species} (Tree ID: ${treeId}) with DirtTrails! ${formatKg(co2OffsetKg)} CO₂ absorbed.`,
      url: `${window.location.origin}/conservation/geotagging?tree=${treeId}`,
    };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch {}
    } else {
      navigator.clipboard.writeText(shareData.url);
      alert('Certificate link copied to clipboard!');
    }
  };

  const daysAgo = plantedDaysAgo();
  const isNewPlanting = daysAgo !== null && daysAgo < 30;

  return (
    <div id="cert-card" className="w-full max-w-3xl">
      {/* Printable certificate landscape frame */}
      <div id="printable-certificate" className="border-2 border-emerald-900/15 ring-1 ring-inset ring-emerald-800/10 rounded-xl bg-white p-4 relative overflow-hidden">
        {/* Outer emerald frame */}
        <div className="absolute inset-0 border-4 border-emerald-900/20 rounded-[16px] pointer-events-none z-0" />
        <div className="absolute inset-[8px] border border-emerald-900/10 rounded-[20px] pointer-events-none z-0" />

        {/* Header */}
        <div className="relative z-10 bg-white px-6 pt-6 pb-4 border-b border-emerald-900/20">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-lg">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L15 9H9L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 22L9 15H15L12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3 12L9 12L9 18L3 18L3 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M15 12L21 12L21 18L15 18L15 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-black text-emerald-900 tracking-[0.1em] mt-0 text-center uppercase">
                DIRTTRAILS CONSERVATION Certificate
              </h2>
            </div>
          </div>
          <div className="relative mt-3">
            <div className="absolute inset-0 h-[1px] bg-emerald-600/30" />
            <div className="relative h-0.5 bg-emerald-600 w-24 -mt-[1px]" />
          </div>
        </div>

        {/* Body */}
        <div className="relative z-10 p-4 mt-3">
          {/* Title row */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1 min-w-0">
              <span className="inline-block text-[11px] font-bold tracking-widest text-emerald-700 uppercase mb-1">
                Certificate of Geotagged Impact
              </span>
              <h3 className="text-3xl font-bold text-slate-900 tracking-tight leading-none mb-1">
                {species}
              </h3>
              <p className="text-sm text-slate-500 uppercase tracking-wider">
                Tree Species
              </p>
            </div>
            <div className="flex items-start gap-4 text-right">
              <div>
                <span className="block text-[10px] font-semibold tracking-widest text-slate-400 uppercase whitespace-nowrap">
                  TREE ID
                </span>
                <span className="font-mono text-base font-bold text-slate-800 whitespace-nowrap tabular-nums">
                  {treeId}
                </span>
              </div>
              <div className="w-px h-12 bg-slate-200 mx-2" />
              <div>
                <span className="block text-[10px] font-semibold tracking-widest text-slate-400 uppercase whitespace-nowrap">
                  CERT. NO.
                </span>
                <span className="font-mono text-base font-bold text-slate-800 whitespace-nowrap shrink-0 tabular-nums">
                  DT-{String(treeId).slice(-6)}
                </span>
              </div>
            </div>
          </div>

          {/* Sponsor & Impact grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-3">
            <div className="md:col-span-8 p-5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col h-full">
              <div className="flex items-center gap-2 mb-3 flex-shrink-0">
                <Users className="h-4 w-4 text-emerald-700" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Certified Conservation & Sustainability Ambassador
                </span>
              </div>
              <p className="text-2xl font-bold text-emerald-800 mb-3 flex-shrink-0 underline">{planterName}</p>
              {teamName && (
                <p className="text-sm text-slate-500 mb-3 flex-shrink-0">From {teamName}</p>
              )}
              <div className="mt-auto pt-3 border-t border-slate-200 flex-shrink-0">
                <span className="block text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                  Country
                </span>
                <p className="text-sm font-medium text-slate-800 truncate">
                  {country || '—'}
                </p>
              </div>
            </div>
            <div className="md:col-span-4 p-5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col h-full flex-shrink-0">
              <div className="flex items-center gap-2 mb-3 flex-shrink-0">
                <Globe className="h-4 w-4 text-emerald-700" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {viewType === 'team' ? 'Team Impact' : 'Impact'}
                </span>
              </div>
              <div className="text-5xl font-extrabold text-emerald-700 flex-shrink-0">{totalTrees}</div>
              <p className="text-xs text-slate-500 mt-1 flex-shrink-0 uppercase tracking-wider">
                {totalTrees === 1 ? 'Tree Planted' : 'Trees Planted'}
              </p>
            </div>
          </div>

          {/* Verification row: GPS, Planted On, CO2 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-3">
            <div className="p-5 rounded-xl border border-slate-100 bg-white flex flex-col h-full">
              <div className="flex items-center gap-2 mb-2 flex-shrink-0">
                <MapPin className="h-4 w-4 text-emerald-600" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  GPS COORDINATES
                </span>
              </div>
              <p className="font-mono text-sm font-semibold text-slate-800 leading-tight flex-shrink-0">
                {coordinates}
              </p>
            </div>
            <div className="p-5 rounded-xl border border-slate-100 bg-white flex flex-col h-full">
              <div className="flex items-center gap-2 mb-2 flex-shrink-0">
                <Calendar className="h-4 w-4 text-emerald-600" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  PLANTED ON
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-800 flex-shrink-0">
                {plantedDate && plantedDate !== '—' ? new Date(plantedDate).toLocaleDateString() : '—'}
              </p>
            </div>
            <div className="p-5 rounded-xl border border-slate-100 bg-white flex flex-col h-full">
              <div className="flex items-center gap-2 mb-2 flex-shrink-0">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  CO₂ ABSORBED
                </span>
              </div>
              {isNewPlanting ? (
                <>
                  <p className="text-sm font-semibold text-emerald-700 flex-shrink-0">
                    ~{Math.round(21.77 * totalTrees)} kg CO₂ / yr
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1 flex-shrink-0 uppercase tracking-wider">
                    Projected Annual Sequestration
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-emerald-700 flex-shrink-0">
                    ~{formatKg(co2OffsetKg)} CO₂ after {formatAgeText(plantedDate)}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1 flex-shrink-0 uppercase tracking-wider">
                    Verified impact
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Ranger Field Audited + QR */}
          <div className="rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50 p-5 flex items-center justify-between gap-6 mb-0">
            <div className="flex items-center gap-4">
              <div className="relative flex-shrink-0">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="QR Code" className="h-16 w-16 rounded-lg border border-emerald-200 bg-white p-1" />
                ) : (
                  <div className="h-16 w-16 rounded-lg border border-emerald-200 bg-white flex items-center justify-center text-emerald-400 text-xs font-mono">
                    QR
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                  Ranger Field Audited
                </p>
                <p className="text-[10px] text-slate-600 mt-0.5 leading-relaxed">
                  Scan QR to inspect live satellite pin, ranger growth logs, and biodiversity notes.
                </p>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Issued</p>
              <p className="text-sm font-semibold text-slate-800">
                {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
        </div>

        {/* Footer signature area */}
        <div className="relative z-10 bg-slate-50 border-t border-slate-200 px-6 pb-4 pt-10">
          <div className="flex justify-between items-start gap-8">
            <div className="text-center flex-1 flex flex-col items-center">
              <div className="h-16 flex items-end justify-center" />
              <div className="flex items-center justify-center border-t border-slate-300 pt-4 w-48 mx-auto mb-3" />
              <p className="text-base font-bold text-slate-900 uppercase tracking-wider mb-1">
                ARIHO GERALD
              </p>
              <p className="text-[9px] text-slate-600 uppercase tracking-wider">CEO & Director of Conservation</p>
            </div>
            <div className="text-center flex-1 flex flex-col items-center">
              <div className="h-16 flex items-end justify-center" />
              <div className="flex items-center justify-center border-t border-slate-300 pt-4 w-48 mx-auto mb-3" />
              <p className="text-base font-bold text-slate-900 uppercase tracking-wider mb-1">
                MUTATINA PASCAL
              </p>
              <p className="text-[9px] text-slate-600 uppercase tracking-wider">Partnerships Lead</p>
            </div>
            <div className="text-center flex-1 flex flex-col items-center">
              <div className="h-16 flex items-end justify-center" />
              <div className="relative inline-block flex-shrink-0">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="40" cy="40" r="36" stroke="#0f3d2e" strokeWidth="2.5" />
                  <circle cx="40" cy="40" r="30" stroke="#16a34a" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx="40" cy="40" r="24" fill="#0f3d2e" />
                  <circle cx="40" cy="40" r="20" fill="none" stroke="#ffffff" strokeWidth="1.5" />
                  <text x="40" y="46" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold" fontFamily="Arial, sans-serif" letter-spacing="1">VERIFIED</text>
                  <path d="M40 30 L40 36 M36 34 L40 30 L44 34" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-emerald-900 text-white text-[8px] px-1.5 py-0.25 rounded uppercase tracking-wider">
                  Official Seal
                </div>
              </div>
            </div>
          </div>
          <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider mt-6 text-center">
            www.dirt-trails.com
          </p>
        </div>
      </div>

      {/* Actions footer (outside printable border, hidden on print) */}
      <div className="no-print border-t border-slate-200 bg-slate-50/30 px-8 pb-6 pt-4 flex gap-3">
        <button
          type="button"
          onClick={handleDownload}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 shadow-md"
        >
          <Download className="h-4 w-4" />
          Download PDF
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
        >
          <Share2 className="h-4 w-4" />
          Share
        </button>
      </div>
    </div>
  );
};

export default DigitalTreeCertificate;
