import React, { useEffect, useState } from "react";
import QRCode from 'qrcode';
import { MapPin, Calendar, Leaf, Download, Share2, ShieldCheck, Award, Users, Globe } from 'lucide-react';

export interface TreeCertificateProps {
  treeId?: string;
  species?: string;
  commonName?: string;
  planterName?: string;
  teamName?: string | null;
  viewType?: 'tree' | 'team';
  coordinates?: string;
  plantedDate?: string;
  co2OffsetKg?: number;
  totalTrees?: number;
  status?: 'Verified';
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
  status = 'Verified',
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
    if (totalMinutes < 60) return `${totalMinutes} min old`;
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

  const handleDownload = () => {
    if (onDownload) { onDownload(); return; }
    const el = document.getElementById('cert-card');
    if (!el) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Certificate - ${treeId}</title><script src="https://cdn.tailwindcss.com"></script><style>@page { size: A4; margin: 14mm; } body{margin:0;padding:0;background:#fff;} .cert{max-width:182mm;width:100%;margin:0 auto;box-shadow:none;border:none;} .no-print{display:none !important;} @media print{body{background:#fff;padding:0;} .cert{box-shadow:none;border:none;max-width:182mm;} .no-print{display:none !important;}}</style></head><body><div id="print-wrap" class="cert">${el.outerHTML}</div><script>window.onload=function(){window.print();}</script></body></html>`);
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

  return (
    <div id="cert-card" className="w-full max-w-[190mm] bg-white border border-slate-200 relative overflow-hidden">
      {/* Certificate outer border frame */}
      <div className="absolute inset-0 border-4 border-emerald-900/20 rounded-2xl pointer-events-none z-0" />
      <div className="absolute inset-[6px] border border-emerald-900/10 rounded-[24px] pointer-events-none z-0" />

      {/* Header */}
      <div className="relative z-10 bg-white px-8 pt-10 pb-6 border-b border-slate-200">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-emerald-600 uppercase">
                DirtTrails <span className="text-emerald-700">.</span>
              </p>
              <h2 className="text-xl font-bold text-emerald-900 tracking-tight">
                Conservation Certificate
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700">
              <Award className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              {status}
            </span>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 h-[1px] bg-emerald-600/30" />
          <div className="relative h-0.5 bg-emerald-600 w-24 -mt-[1px]" />
        </div>
      </div>

      {/* Body */}
      <div className="relative z-10 p-8">
        {/* Title row */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
          <div className="flex-1 min-w-0">
            <span className="inline-block text-[11px] font-bold tracking-widest text-emerald-700 uppercase mb-1">
              Certificate of Geotagged Impact
            </span>
            <h3 className="text-2xl font-bold text-slate-900 italic tracking-tight leading-none mb-1">
              {species}
            </h3>
            <p className="text-sm text-slate-500">tree species</p>
          </div>
          <div className="flex-1 flex items-end justify-center gap-4 text-center md:text-right w-full md:w-auto md:items-end">
            <div>
              <span className="block text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                Tree ID
              </span>
              <span className="font-mono text-base font-bold text-slate-800">
                {treeId}
              </span>
            </div>
            <div className="hidden md:block w-px h-12 bg-slate-200 mx-2" />
            <div>
              <span className="block text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                Certificate No.
              </span>
              <span className="font-mono text-base font-bold text-slate-800">
                DT-{String(treeId).slice(-6)}
              </span>
            </div>
          </div>
        </div>

        {/* Main info grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col h-full">
            <div className="flex items-center gap-2 mb-3 flex-shrink-0">
              <Users className="h-4 w-4 text-emerald-700" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Planted & Sponsored By
              </span>
            </div>
            <p className="text-xl font-bold text-slate-900 mb-3 flex-shrink-0">{planterName}</p>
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
          <div className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col h-full flex-shrink-0">
            <div className="flex items-center gap-2 mb-3 flex-shrink-0">
              <Globe className="h-4 w-4 text-emerald-700" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {viewType === 'team' ? 'Team Impact' : 'Impact'}
              </span>
            </div>
            <div className="text-3xl font-bold text-emerald-700 flex-shrink-0">{totalTrees}</div>
            <p className="text-xs text-slate-500 mt-1 flex-shrink-0">
              {viewType === 'team'
                ? `${totalTrees === 1 ? 'Tree planted by' : 'Trees planted by'} ${planterName}`
                : totalTrees === 1 ? 'Tree planted.' : 'Trees planted.'}
            </p>
          </div>
        </div>

        {/* Details row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="p-5 rounded-xl border border-slate-100 bg-white flex flex-col h-full">
            <div className="flex items-center gap-2 mb-2 flex-shrink-0">
              <MapPin className="h-4 w-4 text-emerald-600" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                GPS Coordinates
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
                Planted On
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
                CO₂ Absorbed
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-800 flex-shrink-0">
              ~{formatKg(co2OffsetKg)} CO₂ after {formatAgeText(plantedDate)}
            </p>
            <p className="text-[10px] text-slate-400 mt-1 flex-shrink-0">Verified impact</p>
          </div>
        </div>

        {/* QR Section */}
        <div className="rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50 p-6 flex items-center justify-between gap-6 mb-0">
          <div className="flex items-center gap-4">
            <div className="relative flex-shrink-0">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR Code" className="h-16 w-16 rounded-lg border border-emerald-200 bg-white p-1" />
              ) : (
                <div className="h-16 w-16 rounded-lg border border-emerald-200 bg-white flex items-center justify-center text-emerald-400 text-xs font-mono">
                  QR
                </div>
              )}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-emerald-900 text-white text-[9px] px-2 py-0.5 rounded">
                Scan to verify
              </div>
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

      {/* Footer with signature area */}
      <div className="relative z-10 bg-slate-50 border-t border-slate-200 px-8 pb-8 pt-10">
        <div className="flex justify-between items-start gap-8">
          <div className="text-center flex-1 flex flex-col items-center">
            <div className="flex items-center justify-center border-t border-slate-300 pt-2 w-48 mx-auto mb-2" />
            <p className="text-base font-bold text-slate-900 uppercase tracking-wider mb-1">
              ARIHO GERALD
            </p>
            <p className="text-[9px] text-slate-400 uppercase tracking-wider">CEO & Director of Conservation</p>
            <div className="h-32 flex items-end justify-center" />
          </div>
          <div className="text-center flex-1 flex flex-col items-center">
            <div className="flex items-center justify-center border-t border-slate-300 pt-2 w-48 mx-auto mb-2" />
            <p className="text-base font-bold text-slate-900 uppercase tracking-wider mb-1">
              MUTATINA PASCAL
            </p>
            <p className="text-[9px] text-slate-400 uppercase tracking-wider">Partnerships Lead</p>
            <div className="h-32 flex items-end justify-center" />
          </div>
          <div className="text-center flex-1 flex flex-col items-center">
            <div className="relative inline-block flex-shrink-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-3 border-emerald-900 bg-emerald-50 text-emerald-800 shadow-[0_0_0_2px_rgba(16,185,129,0.2)]">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-600 bg-white">
                  <Leaf className="h-4 w-4" />
                </div>
              </div>
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-emerald-900 text-white text-[8px] px-1.5 py-0.25 rounded uppercase tracking-wider">
                Official Seal
              </div>
            </div>
            <p className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider mt-2">
              DirtTrails Conservation
            </p>
            <div className="h-32 flex items-end justify-center" />
          </div>
        </div>
      </div>

      {/* Actions */}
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
