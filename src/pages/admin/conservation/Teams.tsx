import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';

type Team = {
  id: string;
  name: string;
  description?: string | null;
  created_at?: string;
};

const AdminConservationTeams = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');

  // Add-Team state
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [addTeamName, setAddTeamName] = useState('');
  const [addTeamDesc, setAddTeamDesc] = useState('');

  // Edit-Team state
  const [showEditTeamModal, setShowEditTeamModal] = useState(false);
  const [editTeamId, setEditTeamId] = useState<string>('');
  const [editTeamName, setEditTeamName] = useState('');
  const [editTeamDesc, setEditTeamDesc] = useState('');

  const navigate = useNavigate();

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

  useEffect(() => {
    fetchTeams();
  }, []);

  const closeAddTeamModal = () => {
    setShowAddTeamModal(false);
    setAddTeamName('');
    setAddTeamDesc('');
  };

  const closeEditTeamModal = () => {
    setShowEditTeamModal(false);
    setEditTeamId('');
    setEditTeamName('');
    setEditTeamDesc('');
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

  const openEditTeamModal = (team: Team) => {
    setEditTeamId(team.id);
    setEditTeamName(team.name);
    setEditTeamDesc(team.description || '');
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
                <th className="p-2">Created</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {teams.filter(t => t.name.toLowerCase().includes(search.toLowerCase())).map(t => (
                <tr key={t.id} className="border-t">
                  <td className="p-2 align-top">{t.name}</td>
                  <td className="p-2 align-top">{t.description || '—'}</td>
                  <td className="p-2 align-top">{t.created_at ? new Date(t.created_at).toLocaleString() : '—'}</td>
                  <td className="p-2 align-top">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditTeamModal(t)}
                        className="px-2 py-1 rounded bg-blue-600 text-white text-sm hover:bg-blue-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteTeam(t.id)}
                        className="px-2 py-1 rounded bg-red-600 text-white text-sm hover:bg-red-700"
                      >
                        Delete
                      </button>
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
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={closeEditTeamModal} className="px-4 py-2 rounded border">Cancel</button>
              <button onClick={updateTeam} className="px-4 py-2 rounded bg-blue-600 text-white">Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminConservationTeams;