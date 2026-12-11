import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';
import { MoreVertical, Edit, Trash2, Mail } from 'lucide-react';
import DigitalTreeCertificate from '../../../components/DigitalTreeCertificate';

type Team = {
  id: string;
  name: string;
  description?: string | null;
  email?: string | null;
  contact?: string | null;
  created_at?: string;
};

const AdminConservationTeams = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [teamTreeCounts, setTeamTreeCounts] = useState<Record<string, number>>({});
  const [teamTreeCarbon, setTeamTreeCarbon] = useState<Record<string, number>>({});

  // Add-Team state
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [addTeamName, setAddTeamName] = useState('');
  const [addTeamDesc, setAddTeamDesc] = useState('');
  const [addTeamEmail, setAddTeamEmail] = useState('');
  const [addTeamContact, setAddTeamContact] = useState('');

  // Edit-Team state
  const [showEditTeamModal, setShowEditTeamModal] = useState(false);
  const [editTeamId, setEditTeamId] = useState<string>('');
  const [editTeamName, setEditTeamName] = useState('');
  const [editTeamDesc, setEditTeamDesc] = useState('');
  const [editTeamEmail, setEditTeamEmail] = useState('');
  const [editTeamContact, setEditTeamContact] = useState('');

  const navigate = useNavigate();

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [certTeam, setCertTeam] = useState<Team | null>(null);
  const [certTrees, setCertTrees] = useState<any[]>([]);
  const [certLoading, setCertLoading] = useState(false);
  const [teamPlantersCount, setTeamPlantersCount] = useState<Record<string, number>>({});
  const [teamSitesCount, setTeamSitesCount] = useState<Record<string, number>>({});

  const fetchTeams = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('teams').select('*').order('name');
    if (error) {
      console.error('Error fetching teams', error);
      setTeams([]);
    } else {
      setTeams((data || []) as Team[]);
    }
    setLoading(false);
  };

  const fetchTeamTreeCounts = async () => {
    try {
      const { data, error } = await supabase
        .from('trees')
        .select('team_id, planted_on, species, planted_by, latitude, longitude')
        .not('team_id', 'is', null);
      if (error) {
        console.error('Error fetching tree counts', error);
        return;
      }
      const counts: Record<string, number> = {};
      const carbon: Record<string, number> = {};
      const speciesMap: Record<string, Set<string>> = {};
      const plantersMap: Record<string, Set<string>> = {};
      const sitesMap: Record<string, Set<string>> = {};
      for (const row of (data || [])) {
        const tid = (row as any).team_id;
        counts[tid] = (counts[tid] || 0) + 1;
        const planted = (row as any).planted_on ? new Date((row as any).planted_on) : null;
        const ageYears = !planted || Number.isNaN(planted.getTime()) ? 0 : Math.max(0, (Date.now() - planted.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
        carbon[tid] = (carbon[tid] || 0) + ageYears * 21.77;

        const sp = (row as any).species;
        if (sp) {
          if (!speciesMap[tid]) speciesMap[tid] = new Set();
          speciesMap[tid].add(sp);
        }
        const planter = (row as any).planted_by;
        if (planter) {
          if (!plantersMap[tid]) plantersMap[tid] = new Set();
          plantersMap[tid].add(planter);
        }
        const lat = (row as any).latitude;
        const lng = (row as any).longitude;
        if (lat != null && lng != null) {
          if (!sitesMap[tid]) sitesMap[tid] = new Set();
          sitesMap[tid].add(`${lat.toFixed(4)},${lng.toFixed(4)}`);
        }
      }
      setTeamTreeCounts(counts);
      setTeamTreeCarbon(carbon);
      setTeamPlantersCount(Object.fromEntries(Object.entries(plantersMap).map(([k, v]) => [k, v.size])));
      setTeamSitesCount(Object.fromEntries(Object.entries(sitesMap).map(([k, v]) => [k, Math.max(v.size, counts[k] || 0)])));
    } catch (e) {
      console.error('Error fetching tree counts:', e);
    }
  };

  useEffect(() => {
    fetchTeams();
    fetchTeamTreeCounts();
  }, []);

  const closeAddTeamModal = () => {
    setShowAddTeamModal(false);
    setAddTeamName('');
    setAddTeamDesc('');
    setAddTeamEmail('');
    setAddTeamContact('');
  };

  const closeEditTeamModal = () => {
    setShowEditTeamModal(false);
    setEditTeamId('');
    setEditTeamName('');
    setEditTeamDesc('');
    setEditTeamEmail('');
    setEditTeamContact('');
  };

  const createTeam = async () => {
    if (!addTeamName.trim()) {
      setErrorMsg('Please provide a team name.');
      setTimeout(() => setErrorMsg(''), 5000);
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from('teams').insert({
        name: addTeamName.trim(),
        description: addTeamDesc.trim() || null,
        email: addTeamEmail.trim() || null,
        contact: addTeamContact.trim() || null,
      });
      if (error) throw error;
      setSuccessMsg('Team created.');
      setTimeout(() => setSuccessMsg(''), 4000);
      closeAddTeamModal();
      fetchTeams();
    } catch (err: any) {
      console.error('Create team error', err);
      setErrorMsg('Failed to create team: ' + (err?.message || String(err)));
      setTimeout(() => setErrorMsg(''), 8000);
    }
    setLoading(false);
  };

  const updateTeam = async () => {
    if (!editTeamName.trim()) {
      setErrorMsg('Please provide a team name.');
      setTimeout(() => setErrorMsg(''), 5000);
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from('teams').update({
        name: editTeamName.trim(),
        description: editTeamDesc.trim() || null,
        email: editTeamEmail.trim() || null,
        contact: editTeamContact.trim() || null,
      }).eq('id', editTeamId);
      if (error) throw error;
      setSuccessMsg('Team updated.');
      setTimeout(() => setSuccessMsg(''), 4000);
      closeEditTeamModal();
      fetchTeams();
    } catch (err: any) {
      console.error('Update team error', err);
      setErrorMsg('Failed to update team: ' + (err?.message || String(err)));
      setTimeout(() => setErrorMsg(''), 8000);
    }
    setLoading(false);
  };

  const deleteTeam = async (id: string) => {
    if (!confirm('Delete this team? Trees assigned to this team will keep their team reference.')) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('teams').delete().eq('id', id);
      if (error) throw error;
      setSuccessMsg('Team deleted.');
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchTeams();
    } catch (err: any) {
      console.error('Delete team error', err);
      setErrorMsg('Failed to delete team: ' + (err?.message || String(err)));
      setTimeout(() => setErrorMsg(''), 8000);
    }
    setLoading(false);
  };

  const handleCertificate = async (t: Team) => {
    setCertTeam(t);
    setCertTrees([]);
    setCertLoading(true);
    try {
      const { data, error } = await supabase
        .from('trees')
        .select('id, external_id, species, latitude, longitude, planted_by, email, team_id, planted_on, images, count, approved, created_at')
        .eq('team_id', t.id)
        .order('planted_on', { ascending: false });
      if (error) {
        console.error('Certificate fetch error', error);
        setCertTrees([]);
      } else {
        setCertTrees((data || []) as any[]);
      }
    } catch (e) {
      console.error('Certificate fetch error', e);
      setCertTrees([]);
    } finally {
      setCertLoading(false);
    }
  };

  const openEditTeamModal = (team: Team) => {
    setEditTeamId(team.id);
    setEditTeamName(team.name);
    setEditTeamDesc(team.description || '');
    setEditTeamEmail(team.email || '');
    setEditTeamContact(team.contact || '');
    setShowEditTeamModal(true);
  };

  return (
    <div className="container mx-auto p-4">
      {successMsg && (
        <div className="fixed top-6 right-6 z-50">
          <div className="bg-emerald-600 text-white px-4 py-2 rounded shadow">{successMsg}</div>
        </div>
      )}
      {errorMsg && (
        <div className="fixed top-6 left-6 z-50">
          <div className="bg-red-600 text-white px-4 py-2 rounded shadow">{errorMsg}</div>
        </div>
      )}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-1">Conservation — Teams</h1>
          <p className="text-sm text-gray-600">Manage tree planting teams.</p>
        </div>
        <button onClick={() => navigate('/admin/conservation/trees')} className="px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700">Back to Trees</button>
      </div>

      <div className="mb-4 flex items-center gap-4">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search team name"
          className="border px-3 py-2 rounded w-64"
        />
        <button onClick={() => fetchTeams()} className="px-3 py-2 bg-green-600 text-white rounded">Refresh</button>
        <button onClick={() => setShowAddTeamModal(true)} className="px-4 py-2 rounded bg-blue-600 text-white">Add Team</button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">Loading teams…</div>
      ) : (
        <div className="overflow-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="text-left">
                <th className="p-2">Team Name</th>
                <th className="p-2">Description</th>
                <th className="p-2">Email</th>
                <th className="p-2">Contact</th>
                <th className="p-2">Created</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {teams.filter(t => t.name.toLowerCase().includes(search.toLowerCase())).map(t => (
                <tr key={t.id} className="border-t">
                  <td className="p-2 align-top">{t.name}</td>
                  <td className="p-2 align-top">{t.description || '—'}</td>
                  <td className="p-2 align-top">{t.email || '—'}</td>
                  <td className="p-2 align-top">{t.contact || '—'}</td>
                  <td className="p-2 align-top">{t.created_at ? new Date(t.created_at).toLocaleString() : '—'}</td>
                  <td className="p-2 align-top">
                    <div className="relative inline-block">
                      <button
                        onClick={() => setOpenMenuId(openMenuId === t.id ? null : t.id)}
                        onBlur={() => setTimeout(() => setOpenMenuId(null), 150)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {openMenuId === t.id && (
                        <div className="absolute right-0 top-8 z-20 w-40 bg-white rounded-xl shadow-lg border border-gray-200 py-1 text-left">
                          <button
                            onClick={() => { openEditTeamModal(t); setOpenMenuId(null); }}
                            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Edit className="h-3.5 w-3.5 mr-2" /> Edit
                          </button>
                          <button
                            onClick={() => { handleCertificate(t); }}
                            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Mail className="h-3.5 w-3.5 mr-2" /> Certificate
                          </button>
                          <button
                            onClick={() => { deleteTeam(t.id); setOpenMenuId(null); }}
                            className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Team Modal */}
      {showAddTeamModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
          <div className="absolute inset-0 bg-black opacity-40" onClick={closeAddTeamModal} />
          <div className="bg-white rounded shadow-lg w-full max-w-md p-6 relative z-10 max-h-[80vh] overflow-auto">
            <h2 className="text-lg font-semibold mb-4">Add Team</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Team Name</label>
                <input
                  value={addTeamName}
                  onChange={e => setAddTeamName(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="e.g. Community Rangers"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
                <input
                  value={addTeamDesc}
                  onChange={e => setAddTeamDesc(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Describe this planting team"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email (optional)</label>
                <input
                  value={addTeamEmail}
                  onChange={e => setAddTeamEmail(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="team@example.com"
                  type="email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact / Phone (optional)</label>
                <input
                  value={addTeamContact}
                  onChange={e => setAddTeamContact(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="+256 xxx xxx xxx"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={closeAddTeamModal} className="px-4 py-2 rounded border">Cancel</button>
              <button onClick={createTeam} className="px-4 py-2 rounded bg-blue-600 text-white">Create Team</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Team Modal */}
      {showEditTeamModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
          <div className="absolute inset-0 bg-black opacity-40" onClick={closeEditTeamModal} />
          <div className="bg-white rounded shadow-lg w-full max-w-md p-6 relative z-10 max-h-[80vh] overflow-auto">
            <h2 className="text-lg font-semibold mb-4">Edit Team</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Team Name</label>
                <input
                  value={editTeamName}
                  onChange={e => setEditTeamName(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
                <input
                  value={editTeamDesc}
                  onChange={e => setEditTeamDesc(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email (optional)</label>
                <input
                  value={editTeamEmail}
                  onChange={e => setEditTeamEmail(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  type="email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact / Phone (optional)</label>
                <input
                  value={editTeamContact}
                  onChange={e => setEditTeamContact(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={closeEditTeamModal} className="px-4 py-2 rounded border">Cancel</button>
              <button onClick={updateTeam} className="px-4 py-2 rounded bg-blue-600 text-white">Save Changes</button>
            </div>
          </div>
        </div>
      )}
      {certTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2">
          <div className="absolute inset-0 bg-black opacity-50 backdrop-blur-sm" onClick={() => setCertTeam(null)} />
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[880px] p-0 relative z-10 max-h-[95vh] flex flex-col">
            <button
              type="button"
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 z-20"
              onClick={() => setCertTeam(null)}
            >
              ✕
            </button>
            <div className="relative flex-1 min-h-0 overflow-y-auto">
              {certLoading ? (
                <div className="p-8 flex items-center justify-center text-gray-500">Loading trees for {certTeam?.name}…</div>
              ) : (
                <DigitalTreeCertificate
                  treeId={certTrees[0]?.external_id || certTeam?.id || 'TEAM'}
                  species={certTrees[0]?.species || certTeam?.name || 'Team'}
                  planterName={certTeam?.name || 'Team'}
                  teamName={certTeam?.name || undefined}
                  viewType="team"
                  coordinates={certTrees[0]?.latitude != null && certTrees[0]?.longitude != null
                    ? `${certTrees[0].latitude?.toFixed(4)}, ${certTrees[0].longitude?.toFixed(4)}`
                    : '—'}
                  plantedDate={certTrees[0]?.planted_on || certTeam?.created_at || '—'}
                  co2OffsetKg={teamTreeCarbon[certTeam?.id] || 0}
                  totalTrees={certTrees.length > 0 ? certTrees.reduce((sum, t) => sum + (Number(t.count) || 1), 0) : teamTreeCounts[certTeam?.id] || 0}
                  speciesList={Array.from(new Set(certTrees.map(t => t.species).filter(Boolean)))}
                  uniquePlantersCount={certTrees.length > 0 ? new Set(certTrees.map(t => t.planted_by).filter(Boolean)).size : teamPlantersCount[certTeam?.id] || 1}
                  siteCount={certTrees.length > 0 ? new Set(certTrees.filter(t => t.latitude != null && t.longitude != null).map(t => `${t.latitude.toFixed(4)},${t.longitude.toFixed(4)}`)).size : teamSitesCount[certTeam?.id] || teamTreeCounts[certTeam?.id] || 1}
                  trees={certTrees.length > 0 ? certTrees.map(t => ({
                    external_id: t.external_id,
                    species: t.species,
                    latitude: t.latitude,
                    longitude: t.longitude,
                    planted_on: t.planted_on,
                    count: t.count,
                  })) : undefined}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminConservationTeams;