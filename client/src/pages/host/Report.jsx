import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowUpDown, Download, RefreshCw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import toast from 'react-hot-toast';
import { gameService } from '../../services/gameService.js';
import { useTheme } from '../../contexts/ThemeContext.jsx';
import Navbar from '../../components/common/Navbar.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import Spinner from '../../components/common/Spinner.jsx';

export default function Report() {
  const { gameId } = useParams();
  const { theme } = useTheme();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notReady, setNotReady] = useState(false);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('rank');
  const [sortAsc, setSortAsc] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const loadReport = useCallback(async signal => {
    setLoading(true);
    setNotReady(false);
    try {
      const data = await gameService.getReport(gameId, { page, limit: 20, sort: sortAsc ? sortBy : '-' + sortBy }, signal);
      if (!signal?.aborted) setReport(data);
    } catch (err) {
      if (signal?.aborted) return;
      if (err.code === 'REPORT_NOT_READY') {
        setNotReady(true);
      } else {
        toast.error(err.message || 'Failed to load report');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [gameId, page, sortAsc, sortBy]);

  useEffect(() => {
    const controller = new AbortController();
    loadReport(controller.signal);
    return () => controller.abort();
  }, [loadReport]);

  const summary = report?.summary ?? (report && {
    playerCount: report.playerCount,
    questionCount: report.questions.length,
    avgScore: 0,
    avgAccuracy: 0
  });

  const chartData = useMemo(() => {
    if (!report) return [];
    return (report.questions || []).map(q => ({
      name: `Q${q.index + 1}`,
      accuracy: q.accuracy === null ? 0 : Math.round(q.accuracy * 100),
      answered: q.answered,
      text: q.text
    }));
  }, [report]);

  const chartTheme = theme === 'dark'
    ? {
        grid: '#3a332a',
        axis: '#9c9080',
        axisLine: '#3a332a',
        tooltipBg: '#1c1915',
        tooltipBorder: '#3a332a',
        tooltipText: '#f2ebdd',
        bar: '#e58a72',
        cursor: 'rgba(242, 235, 221, 0.06)'
      }
    : {
        grid: '#e6dcc9',
        axis: '#756b5e',
        axisLine: '#d9cfbe',
        tooltipBg: '#fbf7ee',
        tooltipBorder: '#d9cfbe',
        tooltipText: '#1c1915',
        bar: '#b93a22',
        cursor: 'rgba(28, 25, 21, 0.04)'
      };

  const toggleSort = column => {
    setPage(1);
    if (sortBy === column) {
      setSortAsc(prev => !prev);
    } else {
      setSortBy(column);
      setSortAsc(column !== 'score');
    }
  };

  const handleCsv = async () => {
    setDownloading(true);
    try {
      await gameService.downloadReportCsv(gameId);
      toast.success('CSV downloaded');
    } catch (err) {
      toast.error(err.message || 'Failed to download CSV');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/host/games"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} /> Game history
          </Link>
          {report && (
            <Button onClick={handleCsv} loading={downloading}>
              <Download className="h-4 w-4" strokeWidth={1.6} /> Export CSV
            </Button>
          )}
        </div>

        {loading ? (
          <Spinner label="Building the report" size="lg" />
        ) : notReady ? (
          <Card className="mx-auto mt-8 max-w-md px-6 py-10 text-center">
            <AlertTriangle className="mx-auto h-9 w-9 text-signal-gold" strokeWidth={1.5} />
            <h1 className="mt-3 font-display text-2xl text-ink">Report not ready yet</h1>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Finish the live game on the projector screen so final scores and round batches are
              saved.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <Button onClick={() => loadReport()} variant="secondary">
                <RefreshCw className="h-4 w-4" strokeWidth={1.6} /> Retry
              </Button>
              <Link to={`/host/game/${gameId}`}>
                <Button>Open projector</Button>
              </Link>
            </div>
          </Card>
        ) : report ? (
          <>
            <div className="mt-5">
              <p className="font-mono text-[11px] text-ink-muted">Session report</p>
              <h1 className="mt-1 font-display text-3xl text-ink">{report.title}</h1>
              <p className="mt-1 text-sm text-ink-soft">
                {[
                  report.hostName && `Hosted by ${report.hostName}`,
                  report.endedAt && `Completed ${new Date(report.endedAt).toLocaleString()}`,
                  report.durationSec != null && `${Math.floor(report.durationSec / 60)}m ${Math.floor(report.durationSec % 60)}s`
                ].filter(Boolean).join(' · ')}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 divide-ink-line rounded-card border border-ink-line bg-cream sm:grid-cols-4 sm:divide-x">
              {[
                ['Players', summary.playerCount, ''],
                ['Questions', summary.questionCount, ''],
                ['Average score', summary.avgScore.toLocaleString(), ''],
                ['Average accuracy', `${summary.avgAccuracy}%`, '']
              ].map(([label, value]) => (
                <div key={label} className="px-5 py-4">
                  <p className="text-xs text-ink-muted">{label}</p>
                  <p className="qb-figure mt-1 text-2xl text-ink">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <div className="flex items-baseline justify-between gap-3 border-b border-ink-line px-5 py-4">
                  <h2 className="font-display text-lg text-ink">Accuracy per question</h2>
                  <span className="font-mono text-[11px] text-ink-muted">percent</span>
                </div>
                <div className="h-72 w-full px-3 py-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
                      <CartesianGrid stroke={chartTheme.grid} vertical={false} />
                      <XAxis
                        dataKey="name"
                        stroke={chartTheme.axis}
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: chartTheme.axisLine }}
                      />
                      <YAxis
                        domain={[0, 100]}
                        stroke={chartTheme.axis}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: chartTheme.cursor }}
                        contentStyle={{
                          backgroundColor: chartTheme.tooltipBg,
                          borderColor: chartTheme.tooltipBorder,
                          borderRadius: '9px',
                          fontSize: '12px',
                          color: chartTheme.tooltipText
                        }}
                      />
                      <Bar dataKey="accuracy" fill={chartTheme.bar} radius={[3, 3, 0, 0]} maxBarSize={44} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="lg:col-span-5">
                <div className="flex items-baseline justify-between gap-3 border-b border-ink-line px-5 py-4">
                  <h2 className="font-display text-lg text-ink">Hardest questions</h2>
                  <AlertTriangle className="h-4 w-4 text-signal-gold" strokeWidth={1.6} />
                </div>
                <div className="p-5">
                  {report.hardest?.length === 0 ? (
                    <p className="text-sm text-ink-soft">No graded questions in this session.</p>
                  ) : (
                    <div className="divide-y divide-ink-line">
                      {report.hardest.map(q => (
                        <div key={q.index} className="py-3 first:pt-0 last:pb-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-ink-muted">Q{q.index + 1}</span>
                            <span className="font-mono text-xs text-signal-red">
                              {Math.round((q.accuracy ?? 0) * 100)}%
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-medium leading-snug text-ink">{q.text}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                            {q.answered} responses
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </div>

            <Card className="mt-5 overflow-x-auto">
              <div className="flex items-baseline justify-between gap-3 border-b border-ink-line px-5 py-4">
                <h2 className="font-display text-lg text-ink">Player results</h2>
                <span className="font-mono text-[11px] text-ink-muted">
                  {report.playerPagination?.total ?? report.players.length} total
                </span>
              </div>
              <table className="qb-table">
                <thead>
                  <tr>
                    {[
                      ['rank', 'Rank'],
                      ['nickname', 'Nickname'],
                      ['score', 'Score']
                    ].map(([key, label]) => (
                      <th key={key}>
                        <button
                          type="button"
                          onClick={() => toggleSort(key)}
                          className="inline-flex items-center gap-1 transition-colors hover:text-ink"
                        >
                          {label} <ArrowUpDown className="h-3 w-3" strokeWidth={1.6} />
                        </button>
                      </th>
                    ))}
                    <th>Correct</th>
                    <th>Avg time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.players.map(p => (
                    <tr key={p.playerId}>
                      <td className="qb-figure text-ink">{p.rank ? `#${p.rank}` : '—'}</td>
                      <td className="font-medium text-ink">{p.nickname}</td>
                      <td className="qb-figure text-ink">{p.score.toLocaleString()}</td>
                      <td className="text-ink-soft">{p.correctCount}</td>
                      <td className="qb-figure text-ink-soft">
                        {((p.averageResponseMs ?? 0) / 1000).toFixed(2)}s
                      </td>
                      <td>
                        {p.kicked ? <Badge tone="rose">Kicked</Badge> : <Badge tone="emerald">Completed</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {report.playerPagination?.totalPages > 1 && (
                <nav aria-label="Player results pages" className="flex items-center justify-between gap-3 border-t border-ink-line px-5 py-4">
                  <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    Previous
                  </Button>
                  <span className="font-mono text-xs text-ink-muted">
                    {page} / {report.playerPagination.totalPages}
                  </span>
                  <Button size="sm" variant="secondary" disabled={page >= report.playerPagination.totalPages} onClick={() => setPage(page + 1)}>
                    Next
                  </Button>
                </nav>
              )}
            </Card>
          </>
        ) : null}
      </main>
    </div>
  );
}
