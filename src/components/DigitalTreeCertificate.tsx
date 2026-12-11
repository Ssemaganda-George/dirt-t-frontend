import React, { useEffect, useState } from "react";
import QRCode from 'qrcode';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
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
  speciesList?: string[];
  uniquePlantersCount?: number;
  siteCount?: number;
  trees?: Array<{
    external_id?: string | null;
    species: string;
    latitude?: number | null;
    longitude?: number | null;
    planted_on?: string | null;
    count?: number;
  }>;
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
  speciesList = [],
  uniquePlantersCount = 1,
  siteCount = 1,
  trees,
  onDownload,
  onShare,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [country, setCountry] = useState<string>('');

  // Build the list of trees to display on this certificate. When a `trees` array
  // is supplied (e.g. all trees for one planter), show them all together; otherwise
  // fall back to the single-tree props passed in.
  const treeItems: Array<{
    external_id?: string | null;
    species: string;
    latitude?: number | null;
    longitude?: number | null;
    planted_on?: string | null;
    count?: number;
  }> = (trees && trees.length > 0 ? trees : [{ external_id: treeId, species, latitude: undefined, longitude: undefined, planted_on: plantedDate, count: 1 }]);

  const totalTreesFromItems = treeItems.reduce((sum, t) => sum + (Number(t.count) || 1), 0);
  const speciesListFromItems = Array.from(new Set(treeItems.map(t => t.species).filter(Boolean)));
  const firstTree = treeItems[0];
  const certTreeId = firstTree?.external_id || treeId || 'DT-2026-004';
  const certTotalTrees = totalTrees !== undefined ? totalTrees : totalTreesFromItems;
  const certSpeciesList = speciesList && speciesList.length > 0 ? speciesList : speciesListFromItems;

  const cohortId = `TEAM-${String(certTreeId).slice(0, 6).toUpperCase()}`;
  const isTeam = viewType === 'team';

  useEffect(() => {
    const data = `${window.location.origin}/conservation/geotagging?tree=${encodeURIComponent(planterName || certTreeId)}`;
    QRCode.toDataURL(data, { width: 140, margin: 2, color: { dark: '#166534', light: '#ffffff' } })
      .then((url: string) => setQrDataUrl(url))
      .catch(() => {});
  }, [planterName, certTreeId]);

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

  const getSpeciesClassification = (species: string): string => {
    const s = species.toLowerCase();
    const indigenous = ['musambya', 'markhamia lutea', 'ficus natalensis', 'prunus africana', 'mahogany'];
    const agroforestry = ['avocado', 'ovacado', 'mango', 'jackfruit', 'guava', 'lemon', 'soursop', 'java plum', 'jambula'];
    if (indigenous.includes(s)) return 'INDIGENOUS CANOPY & BIODIVERSITY SPECIES';
    if (agroforestry.includes(s)) return 'AGROFORESTRY & COMMUNITY LIVELIHOOD SPECIES';
    return 'CONSERVATION & CANOPY SHADE SPECIES';
  };

  const handleDownload = async () => {
    if (onDownload) { onDownload(); return; }
    const el = document.getElementById('printable-certificate');
    if (!el) return;

    el.scrollTop = 0;
    const modal = el.closest('[role="dialog"], .fixed.inset-0, .z-50');
    if (modal) { (modal as HTMLElement).scrollTop = 0; }

    const canvas = await html2canvas(el, {
      windowWidth: 794,
      scale: 2,
      useCORS: true,
      backgroundColor: '#FAF9F5',
      logging: false,
    });

    const imgData = canvas.toDataURL('image/png', 1.0);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    pdf.setFillColor(250, 249, 245);
    pdf.rect(0, 0, 210, 297, 'F');

    pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
    pdf.save(`DirtTrails-Certificate-${planterName}-${treeId}.pdf`);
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
      <div id="printable-certificate" className="border-2 border-emerald-900/15 ring-1 ring-inset ring-emerald-800/10 rounded-xl bg-[#FAF9F5] p-4 relative overflow-hidden">
        {/* Indigenous leaf watermark */}
        <svg width="100%" height="100%" className="pointer-events-none opacity-[0.04] absolute inset-0 z-0" style={{ filter: 'blur(2px)' }}>
          <path d="M20 40 Q60 10 100 40 Q60 70 20 40 Z" fill="#0F5132" />
          <path d="M80 20 Q120 50 80 80 Q40 50 80 20 Z" fill="#15803D" opacity={0.6} />
        </svg>

        {/* Outer emerald frame */}
        <div className="absolute inset-0 border-4 border-[#0F5132]/20 rounded-[16px] pointer-events-none z-0" />
        <div className="absolute inset-[8px] border-[#0F5132]/10 rounded-[20px] pointer-events-none z-0" />

        {/* Header */}
        <div className="relative z-10 bg-[#FAF9F5] px-6 pt-6 pb-4 border-b border-[#0F5132]/20">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#15803D] text-white shadow-lg">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L15 9H9L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 22L9 15H15L12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3 12L9 12L9 18L3 18L3 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M15 12L21 12L21 18L15 18L15 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-[0.2em] text-[#0F5132] uppercase text-center mt-0 mb-0">
                DIRTTRAILS CONSERVATION Certificate
              </h2>
            </div>
          </div>
          <div className="relative mt-3">
            <div className="absolute inset-0 h-[1px] bg-[#15803D]/30" />
            <div className="relative h-0.5 bg-[#0F5132] w-24 -mt-[1px]" />
          </div>
        </div>

        {/* Body */}
        <div className="relative z-10 p-4 mt-3">
          {/* Title row */}
          {isTeam ? (
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1 min-w-0 pr-4">
                <span className="inline-block text-[10px] font-semibold tracking-[0.12em] text-[#15803D] uppercase mb-1">
                  Team Conservation Certificate
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-tight mb-1 whitespace-nowrap">
                  {speciesList.length > 0
                    ? speciesList.slice(0, 3).map(s => s.trim()).join(', ') + (speciesList.length > 3 ? ` & ${speciesList.length - 3} more` : '')
                    : 'Multi-Species Reforestation Cohort'}
                </h3>
                <p className="text-sm text-slate-500 uppercase tracking-[0.12em]">
                  {speciesList.length > 0 ? `${speciesList.length} Species` : `${totalTrees} Trees`}
                </p>
              </div>
              <div className="flex items-start gap-4 text-right shrink-0">
                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase whitespace-nowrap">
                    COHORT ID
                  </span>
                  <span className="font-mono text-base font-bold leading-snug text-slate-900 whitespace-nowrap shrink-0 tabular-nums">
                    {cohortId}
                  </span>
                </div>
                <div className="w-px h-12 bg-slate-200 mx-2 shrink-0" />
                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase whitespace-nowrap">
                    CERT. NO.
                  </span>
                  <span className="font-mono text-base font-bold leading-snug text-slate-900 whitespace-nowrap shrink-0 tabular-nums">
                    DT-TEAM-{String(treeId).slice(0, 6).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1 min-w-0">
                <span className="inline-block text-[10px] font-semibold tracking-[0.12em] text-[#15803D] uppercase mb-1">
                  Certificate of Geotagged Impact
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none mb-1 whitespace-nowrap">
                  {certSpeciesList.length > 0 ? certSpeciesList.join(', ') : (species || 'Tree')}
                </h3>
                <p className="text-sm text-slate-500 uppercase tracking-[0.12em]">
                  {getSpeciesClassification(certSpeciesList[0] || species || '')}
                </p>
              </div>
              <div className="flex items-start gap-4 text-right shrink-0">
                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase whitespace-nowrap">
                    TREE ID
                  </span>
                  <span className="font-mono text-base font-bold leading-snug text-slate-900 whitespace-nowrap shrink-0 tabular-nums">
                    {certTreeId}
                  </span>
                </div>
                <div className="w-px h-12 bg-slate-200 mx-2 shrink-0" />
                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase whitespace-nowrap">
                    CERT. NO.
                  </span>
                  <span className="font-mono text-base font-bold leading-snug text-slate-900 whitespace-nowrap shrink-0 tabular-nums">
                    DT-{String(certTreeId).slice(-6)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Sponsor & Impact grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-3">
            <div className="md:col-span-8 p-5 rounded-xl border border-slate-200 bg-white flex flex-col h-full">
              {isTeam ? (
                <>
                  <div className="flex items-center gap-2 mb-3 flex-shrink-0">
                    <Users className="h-4 w-4 text-[#15803D]" />
                    <span className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                      VERIFIED CONSERVATION PARTNER
                    </span>
                  </div>
                  <p className={isTeam ? 'text-2xl font-black text-slate-900 leading-tight mb-3 flex-shrink-0 truncate' : 'text-3xl font-black text-slate-900 leading-snug mb-3 flex-shrink-0 whitespace-nowrap'}>
                    {planterName}
                  </p>
                  <p className="text-xs text-slate-500 mb-3 flex-shrink-0 uppercase tracking-[0.12em]">
                    {uniquePlantersCount > 1 ? `${uniquePlantersCount} Participating Members` : 'Institutional Conservation Initiative'}
                  </p>
                  <div className="mt-auto pt-3 pb-4 border-t border-slate-200 flex-shrink-0">
                    <span className="block text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                      Planting Scope
                    </span>
                    <p className="text-sm font-semibold text-slate-900 whitespace-nowrap">
                      {country || 'Uganda'} • {siteCount} Geotagged Sites
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-3 flex-shrink-0">
                    <Users className="h-4 w-4 text-[#15803D]" />
                    <span className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                      Certified Conservation & Sustainability Ambassador
                    </span>
                  </div>
                  <p className="text-3xl font-black text-slate-900 leading-snug mb-3 flex-shrink-0">{planterName}</p>
                  {teamName && (
                    <p className="text-sm text-slate-500 mb-3 flex-shrink-0">From {teamName}</p>
                  )}
                  <div className="mt-auto pt-3 pb-4 border-t border-slate-200 flex-shrink-0">
                    <span className="block text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                      Country
                    </span>
                    <p className="text-sm font-semibold text-slate-900">
                      {country || '—'}
                    </p>
                  </div>
                </>
              )}
            </div>
            <div className="md:col-span-4 p-5 rounded-xl border border-slate-200 bg-white flex flex-col h-full flex-shrink-0">
              <div className="flex items-center gap-2 mb-3 flex-shrink-0">
                <Globe className="h-4 w-4 text-[#15803D]" />
                <span className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                  TOTAL IMPACT
                </span>
              </div>
              <div className="text-4xl font-extrabold text-[#0F5132] leading-none mb-2 block">{certTotalTrees}</div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-[0.12em]">
                {certTotalTrees === 1 ? 'Tree Planted' : 'Trees Planted'}
              </p>
            </div>
          </div>

          {/* Verification row: Sites / Planted On / CO2 */}
          <div className={`grid grid-cols-1 md:grid-cols-${isTeam ? 3 : 2} gap-5 mb-3`}>
            {isTeam && (
              <div className="p-5 rounded-xl border border-slate-200 bg-white flex flex-col h-full">
                <div className="flex items-center gap-2 mb-2 flex-shrink-0">
                  <Globe className="h-4 w-4 text-[#15803D]" />
                  <span className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase whitespace-nowrap">
                    GEOTAGGED SITES
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900 flex-shrink-0 whitespace-nowrap">
                  {certTotalTrees} Pinned Locations
                </p>
              </div>
            )}
            <div className="p-5 rounded-xl border border-slate-200 bg-white flex flex-col h-full">
              <div className="flex items-center gap-2 mb-2 flex-shrink-0">
                <Calendar className="h-4 w-4 text-[#15803D]" />
                <span className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase whitespace-nowrap">
                  PLANTED ON
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-900 flex-shrink-0">
                {plantedDate && plantedDate !== '—' ? new Date(plantedDate).toLocaleDateString() : '—'}
              </p>
            </div>
            <div className="p-5 rounded-xl border border-slate-200 bg-white flex flex-col h-full">
              <div className="flex items-center gap-2 mb-2 flex-shrink-0">
                <ShieldCheck className="h-4 w-4 text-[#0F5132]" />
                <span className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase whitespace-nowrap">
                  CO₂ ABSORBED
                </span>
              </div>
              {isTeam ? (
                <>
                  <p className="text-sm font-semibold text-[#0F5132] flex-shrink-0 whitespace-nowrap">
                    ~{Math.round(21.77 * certTotalTrees)} kg CO₂ / yr
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1 flex-shrink-0 uppercase tracking-[0.12em]">
                    Projected Annual Sequestration
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5 flex-shrink-0 uppercase tracking-[0.12em]">
                    Biodiversity & Watershed Impact
                  </p>
                </>
              ) : (
                <>
                  {isNewPlanting ? (
                    <>
                      <p className="text-sm font-semibold text-[#0F5132] flex-shrink-0 whitespace-nowrap">
                        ~{Math.round(21.77 * certTotalTrees)} kg CO₂ / yr
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1 flex-shrink-0 uppercase tracking-[0.12em]">
                        Projected Annual Sequestration
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5 flex-shrink-0 uppercase tracking-[0.12em]">
                        Biodiversity & Watershed Impact
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-[#0F5132] flex-shrink-0 whitespace-nowrap">
                        ~{formatKg(co2OffsetKg)} CO₂ after {formatAgeText(plantedDate)}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1 flex-shrink-0 uppercase tracking-[0.12em]">
                        Verified impact
                      </p>
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Trees on this certificate (all trees for the planter) */}
          {treeItems.length > 1 && (
            <div className="mb-3">
              <h2 className="text-sm font-semibold text-slate-800 mb-2 flex items-center gap-2">
                <MapPin className="h-3 w-3 text-[#15803D]" />
                Trees on this certificate
              </h2>
              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Tree ID</th>
                      <th className="px-3 py-2 text-left font-medium">Species</th>
                      <th className="px-3 py-2 text-left font-medium">Planted On</th>
                      <th className="px-3 py-2 text-left font-medium">Coordinates</th>
                      <th className="px-3 py-2 text-left font-medium">Trees</th>
                    </tr>
                  </thead>
                  <tbody>
                    {treeItems.map((t, i) => {
                      const lat = t.latitude != null ? t.latitude.toFixed(4) : '—';
                      const lng = t.longitude != null ? t.longitude.toFixed(4) : '—';
                      return (
                        <tr key={i} className="border-t border-slate-100">
                          <td className="px-3 py-2 font-mono text-slate-900">{t.external_id || `TREE-${i + 1}`}</td>
                          <td className="px-3 py-2 text-slate-700">{t.species}</td>
                          <td className="px-3 py-2 text-slate-700">
                            {t.planted_on ? new Date(t.planted_on).toLocaleDateString() : '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-500 text-xs">
                            {lat !== '—' && lng !== '—' ? `${lat}, ${lng}` : '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-700 text-right">{Number(t.count) || 1}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Ranger Field Audited + QR */}
          <div className="rounded-xl border-2 border-dashed border-[#15803D]/20 bg-[#FAF9F5]/50 p-5 flex items-center justify-between gap-6 mb-0">
            <div className="flex items-center gap-4">
              <div className="relative flex-shrink-0">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="QR Code" className="h-16 w-16 rounded-lg border border-[#15803D]/30 bg-white p-1" />
                ) : (
                  <div className="h-16 w-16 rounded-lg border border-[#15803D]/30 bg-white flex items-center justify-center text-[#15803D] text-xs font-mono">
                    QR
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#0F5132] uppercase tracking-[0.12em] whitespace-nowrap">
                  Ranger Field Audited
                </p>
                <p className="text-[10px] text-slate-600 mt-0.5 leading-relaxed">
                  Scan QR to inspect live satellite pin, ranger growth logs, and biodiversity notes.
                </p>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.12em]">Issued</p>
              <p className="text-sm font-semibold text-slate-900">
                {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
        </div>

        {/* Footer signature area */}
        <div className="relative z-10 bg-[#FAF9F5] border-t border-slate-200 px-6 pb-4 pt-10">
          <div className="flex justify-between items-start gap-8">
            <div className="text-center flex-1 flex flex-col items-center">
              <div className="h-16 flex items-end justify-center" />
              <div className="flex items-center justify-center border-t border-slate-300 pt-4 w-48 mx-auto mb-3" />
              <p className="text-base font-bold text-slate-900 uppercase tracking-wider mb-1">
                ARIHO GERALD
              </p>
              <p className="text-[9px] text-slate-600 uppercase tracking-[0.12em]">CEO & Director of Conservation</p>
            </div>
            <div className="text-center flex-1 flex flex-col items-center">
              <div className="h-16 flex items-end justify-center" />
              <div className="flex items-center justify-center border-t border-slate-300 pt-4 w-48 mx-auto mb-3" />
              <p className="text-base font-bold text-slate-900 uppercase tracking-wider mb-1">
                MUTATINA PASCAL
              </p>
              <p className="text-[9px] text-slate-600 uppercase tracking-[0.12em]">Partnerships Lead</p>
            </div>
            <div className="text-center flex-1 flex flex-col items-center">
              <div className="h-16 flex items-end justify-center" />
              <div className="relative inline-block flex-shrink-0">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="40" cy="40" r="37" stroke="#0F5132" strokeWidth="2.5" />
                  <circle cx="40" cy="40" r="30" stroke="#15803D" strokeWidth="1.5" strokeDasharray="2 2" />
                  <circle cx="40" cy="40" r="25" fill="#0F5132" />
                  <circle cx="40" cy="40" r="21" fill="none" stroke="#ffffff" strokeWidth="1.5" />
                  <path id="sealArc" d="M10 40 A30 30 0 0 1 70 40" />
                  <text fontSize="8" fontWeight="bold" fontFamily="Arial, sans-serif" fill="#ffffff" letterSpacing="0.12em">
                    <textPath href="#sealArc" startOffset="10" textAnchor="middle">DIRTTRAILS CONSERVATION</textPath>
                  </text>
                  <text x="40" y="46" textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="bold" fontFamily="Arial, sans-serif" letterSpacing="0.12em">VERIFIED</text>
                  <path d="M40 28 L40 34 M36 32 L40 28 L44 32" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>
          <p className="max-w-md mx-auto text-center leading-relaxed">
            <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-[0.12em]">
              Verified Reforestation & Agroforestry Supporting Local Ecosystems & Conservation Stewards.
            </span>
          </p>
          <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-[0.12em] mt-2 text-center">
            www.dirt-trails.com
          </p>
        </div>
      </div>

      {/* Actions footer (outside printable border, hidden on print) */}
      <div className="no-print border-t border-slate-200 bg-slate-50/30 px-8 pb-6 pt-4 flex gap-3">
        <button
          type="button"
          onClick={handleDownload}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F5132] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D] shadow-md"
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
