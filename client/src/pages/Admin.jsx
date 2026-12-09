import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../services/adminService.js';
import { useAuth } from '../hooks/useAuth.js';
import Navbar from '../components/common/Navbar.jsx';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Badge from '../components/common/Badge.jsx';
import Modal from '../components/common/Modal.jsx';
import Spinner from '../components/common/Spinner.jsx';

export default function Admin() {
  const { user: currentUser } = useAuth();
  const [metrics, setMetrics] = useState({ liveGames: 0, playersOnline: 0, asOf: null });
  const [tab, setTab] = useState('users');

  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [quizzes, setQuizzes] = useState([]);
  const [quizSearch, setQuizSearch] = useState('');
  const [loadingModeration, setLoadingModeration] = useState(true);
  const [moderateTarget, setModerateTarget] = useState(null);
  const [modStatus, setModStatus] = useState('APPROVED');
  const [modReason, setModReason] = useState('');

  const loadMetrics = useCallback(async () => {
    try {
      const data = await adminService.getMetrics();
      setMetrics(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load live metrics');
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const data = await adminService.listUsers({
        limit: 50,
        ...(userSearch.trim() ? { search: userSearch.trim() } : {}),
        ...(roleFilter ? { role: roleFilter } : {}),
        ...(activeFilter ? { isActive: activeFilter } : {})
      });
      setUsers(data.items || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load users');
    } finally {
      setLoadingUsers(false);
    }
  }, [userSearch, roleFilter, activeFilter]);

  const loadModeration = useCallback(async () => {
    setLoadingModeration(true);
    try {
      const data = await adminService.listModeration({
        limit: 50,
        ...(quizSearch.trim() ? { search: quizSearch.trim() } : {})
      });
      setQuizzes(data.items || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load moderation queue');
    } finally {
      setLoadingModeration(false);
    }
  }, [quizSearch]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 220);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  useEffect(() => {
    const timer = setTimeout(loadModeration, 220);
    return () => clearTimeout(timer);
  }, [loadModeration]);

  const toggleUserActive = async target => {
    try {
      const updated = await adminService.setUserActive(target.id, !target.isActive);
      setUsers(prev => prev.map(u => (u.id === target.id ? updated : u)));
      toast.success(updated.isActive ? `${updated.name} reactivated` : `${updated.name} deactivated`);
    } catch (err) {
      toast.error(err.message || 'Could not update user status');
    }
  };

  const changeUserRole = async (target, role) => {
    if (role === target.role || !window.confirm(`Change ${target.name} to ${role}? Existing sessions will be revoked.`)) return;
    try {
      await adminService.setUserRole(target.id, role);
      await loadUsers();
      toast.success('User role updated');
    } catch (err) {
      toast.error(err.message || 'Could not update user role');
    }
  };

  const submitModeration = async e => {
    e.preventDefault();
    if (!moderateTarget) return;
    try {
      const updated = await adminService.moderateQuiz(
        moderateTarget._id,
        modStatus,
        modReason.trim()
      );
      setQuizzes(prev => prev.map(q => (q._id === moderateTarget._id ? updated : q)));
      toast.success(`Quiz marked as ${modStatus}`);
      setModerateTarget(null);
    } catch (err) {
      toast.error(err.message || 'Moderation update failed');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] text-ink-muted">Operations</p>
            <h1 className="mt-1 font-display text-3xl text-ink">Admin console</h1>
            <p className="mt-1 text-sm text-ink-soft">
              Monitor live games, manage access, and moderate public quizzes.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={loadMetrics}>
            <RefreshCw className="h-4 w-4" strokeWidth={1.6} /> Refresh metrics
          </Button>
        </div>

        <div className="mt-6 grid grid-cols-3 divide-ink-line rounded-card border border-ink-line bg-cream sm:divide-x">
          <div className="px-5 py-4">
            <p className="flex items-center gap-1.5 text-xs text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-signal-green" /> Live games
            </p>
            <p className="qb-figure mt-1 text-2xl text-ink">{metrics.liveGames}</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-ink-muted">Players online</p>
            <p className="qb-figure mt-1 text-2xl text-ink">{metrics.playersOnline}</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-ink-muted">Last updated</p>
            <p className="qb-figure mt-1 text-base text-ink">
              {metrics.asOf ? new Date(metrics.asOf).toLocaleTimeString() : '—'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex gap-1 border-b border-ink-line">
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === 'users'
                ? 'border-accent text-ink'
                : 'border-transparent text-ink-soft hover:text-ink'
            }`}
          >
            Users <span className="font-mono text-xs text-ink-muted">({users.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('moderation')}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === 'moderation'
                ? 'border-accent text-ink'
                : 'border-transparent text-ink-soft hover:text-ink'
            }`}
          >
            Public quizzes <span className="font-mono text-xs text-ink-muted">({quizzes.length})</span>
          </button>
        </div>

        {tab === 'users' ? (
          <div className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-12">
              <div className="relative sm:col-span-6">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.6} />
                <input
                  type="text"
                  aria-label="Search users"
                  placeholder="Search by name or email"
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  className="qb-input pl-9"
                />
              </div>
              <select
                aria-label="Filter by role"
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                className="qb-select sm:col-span-3"
              >
                <option value="">All roles</option>
                <option value="HOST">Host</option>
                <option value="ADMIN">Admin</option>
              </select>
              <select
                aria-label="Filter by status"
                value={activeFilter}
                onChange={e => setActiveFilter(e.target.value)}
                className="qb-select sm:col-span-3"
              >
                <option value="">All statuses</option>
                <option value="true">Active only</option>
                <option value="false">Deactivated only</option>
              </select>
            </div>

            {loadingUsers ? (
              <Spinner label="Loading users" />
            ) : (
              <Card className="overflow-x-auto">
                <table className="qb-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => {
                      const isSelf = u.id === currentUser?.id;
                      return (
                        <tr key={u.id}>
                          <td className="font-medium text-ink">{u.name}</td>
                          <td className="text-ink-soft">{u.email}</td>
                          <td>
                            <select
                              aria-label={`Role for ${u.name}`}
                              value={u.role}
                              disabled={isSelf}
                              onChange={e => changeUserRole(u, e.target.value)}
                              className="qb-select h-8 py-0 text-xs disabled:opacity-60"
                            >
                              <option value="HOST">HOST</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>
                          <td>
                            <Badge tone={u.isActive ? 'emerald' : 'rose'}>
                              {u.isActive ? 'Active' : 'Disabled'}
                            </Badge>
                          </td>
                          <td className="text-right">
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={isSelf}
                              onClick={() => toggleUserActive(u)}
                              className={u.isActive ? 'text-signal-red' : ''}
                            >
                              {isSelf ? 'Current admin' : u.isActive ? 'Deactivate' : 'Activate'}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Card>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.6} />
              <input
                type="text"
                aria-label="Search public quizzes"
                placeholder="Search public quizzes"
                value={quizSearch}
                onChange={e => setQuizSearch(e.target.value)}
                className="qb-input pl-9"
              />
            </div>

            {loadingModeration ? (
              <Spinner label="Loading public quizzes" />
            ) : (
              <Card className="overflow-x-auto">
                <table className="qb-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Subject</th>
                      <th>Moderation</th>
                      <th>Reason</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizzes.map(q => {
                      const status = q.moderationStatus || 'APPROVED';
                      const tone =
                        status === 'REMOVED' ? 'rose' : status === 'FLAGGED' ? 'amber' : 'emerald';
                      return (
                        <tr key={q._id}>
                          <td className="font-medium text-ink">{q.title}</td>
                          <td className="text-ink-soft">{q.subject || '—'}</td>
                          <td>
                            <Badge tone={tone}>{status}</Badge>
                          </td>
                          <td className="max-w-xs truncate text-xs text-ink-soft">
                            {q.moderationReason || '—'}
                          </td>
                          <td className="text-right">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setModerateTarget(q);
                                setModStatus(q.moderationStatus || 'APPROVED');
                                setModReason(q.moderationReason || '');
                              }}
                            >
                              <ShieldCheck className="h-4 w-4" strokeWidth={1.6} /> Review
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Card>
            )}
          </div>
        )}
      </main>

      <Modal
        open={Boolean(moderateTarget)}
        onClose={() => setModerateTarget(null)}
        title={`Moderate: ${moderateTarget?.title || ''}`}
      >
        <form onSubmit={submitModeration} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="mod-status" className="qb-label">Status</label>
            <select
              id="mod-status"
              value={modStatus}
              onChange={e => setModStatus(e.target.value)}
              className="qb-select"
            >
              <option value="APPROVED">Approved</option>
              <option value="FLAGGED">Flagged</option>
              <option value="REMOVED">Removed</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="mod-reason" className="qb-label">Reason (optional)</label>
            <textarea
              id="mod-reason"
              rows={3}
              maxLength={500}
              value={modReason}
              onChange={e => setModReason(e.target.value)}
              placeholder="Explain why this quiz was approved, flagged, or removed"
              className="qb-textarea"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModerateTarget(null)}>
              Cancel
            </Button>
            <Button type="submit">Save moderation</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
