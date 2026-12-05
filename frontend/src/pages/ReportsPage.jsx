import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  BarChart3,
  Clock,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  RefreshCw,
  Download,
  Printer,
  Star,
  ShieldAlert,
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export const ReportsPage = () => {
  const [overview, setOverview] = useState(null);
  const [resolutionTimes, setResolutionTimes] = useState(null);
  const [pendingCounts, setPendingCounts] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    try {
      setLoading(true);
      const [ovRes, rtRes, pcRes] = await Promise.all([
        api.getOverviewMetrics(),
        api.getResolutionTimes(),
        api.getPendingCounts(),
      ]);
      setOverview(ovRes.data);
      setResolutionTimes(rtRes.data);
      setPendingCounts(pcRes.data);
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleDownloadCSV = () => {
    const token = localStorage.getItem('campusvoice_token');
    fetch(api.getExportCSVUrl(), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `CampusVoice_Report_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      })
      .catch((err) => alert('Failed to download CSV: ' + err.message));
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center', color: '#94a3b8' }}>
        Running MongoDB aggregation pipelines & assembling visual charts...
      </div>
    );
  }

  // --- Chart 1: Resolution Time Bar Chart ---
  const barChartData = {
    labels: resolutionTimes?.byDepartment?.map((d) => d.departmentCode || d.departmentName) || [],
    datasets: [
      {
        label: 'Avg Resolution Time (Hours)',
        data: resolutionTimes?.byDepartment?.map((d) => d.avgResolutionHours) || [],
        backgroundColor: 'rgba(37, 99, 235, 0.75)',
        borderColor: 'rgb(37, 99, 235)',
        borderWidth: 1,
        borderRadius: 4,
      },
      {
        label: 'Max Resolution Time (Hours)',
        data: resolutionTimes?.byDepartment?.map((d) => d.maxResolutionHours) || [],
        backgroundColor: 'rgba(217, 119, 6, 0.4)',
        borderColor: 'rgb(217, 119, 6)',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      tooltip: {
        callbacks: {
          label: (context) => ` ${context.dataset.label}: ${context.raw} hrs`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Hours' },
      },
    },
  };

  // --- Chart 2: Pending Backlog by Department Doughnut ---
  const deptDoughnutData = {
    labels: pendingCounts?.byDepartment?.map((d) => d.departmentName) || ['No Data'],
    datasets: [
      {
        data: pendingCounts?.byDepartment?.map((d) => d.totalPending) || [0],
        backgroundColor: [
          '#2563eb',
          '#f59e0b',
          '#10b981',
          '#8b5cf6',
          '#ec4899',
          '#06b6d4',
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 5rem' }}>
      {/* Header & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#0f172a' }}>
            Campus Analytics & Aggregation Reports
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
            Real-time pipeline metrics, automated SLA monitoring, and resolution velocity.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button onClick={loadReports} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button onClick={handleDownloadCSV} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderColor: '#2563eb', color: '#2563eb' }}>
            <Download size={15} /> Export CSV
          </button>
          <button onClick={handlePrint} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Printer size={15} /> Print Report
          </button>
        </div>
      </div>

      {/* KPI Overview Grid */}
      {overview && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Total Grievances</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#0f172a' }}>{overview.totalGrievances}</h3>
            <span style={{ fontSize: '0.75rem', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
              <TrendingUp size={14} /> Resolution: {overview.resolutionRate}%
            </span>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Avg Resolution Time</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--primary)' }}>
              {overview.avgResolutionHours} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>hrs</span>
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px', display: 'block' }}>
              Aggregated on closed tickets
            </span>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Complainant Satisfaction</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#eab308', display: 'flex', alignItems: 'center', gap: '4px' }}>
              {overview.avgRating} <Star size={18} fill="#eab308" color="#eab308" />
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px', display: 'block' }}>
              Based on {overview.totalRated || 0} reviews
            </span>
          </div>

          <div className="card" style={{ padding: '1.25rem', borderLeft: overview.slaBreachedCount > 0 ? '4px solid #ef4444' : '4px solid #10b981' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>SLA Breaches / Escalations</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: overview.slaBreachedCount > 0 ? '#dc2626' : '#16a34a', display: 'flex', alignItems: 'center', gap: '6px' }}>
              {overview.slaBreachedCount} {overview.slaBreachedCount > 0 && <ShieldAlert size={20} />}
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px', display: 'block' }}>
              Auto-escalated to Urgent
            </span>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Clock size={18} color="var(--primary)" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a' }}>Resolution Time by Department</h2>
          </div>
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1.25rem' }}>
            Visualizes average vs peak resolution time across institutional departments.
          </p>

          {resolutionTimes?.byDepartment?.length > 0 ? (
            <div style={{ maxHeight: '280px', display: 'flex', justifyContent: 'center' }}>
              <Bar data={barChartData} options={barChartOptions} />
            </div>
          ) : (
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center', padding: '2rem' }}>
              No resolved ticket data available for visualization yet.
            </p>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <BarChart3 size={18} color="#f59e0b" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a' }}>Pending Backlog Distribution</h2>
          </div>
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1.25rem' }}>
            Active open workload shares across departments.
          </p>

          {pendingCounts?.byDepartment?.length > 0 ? (
            <div style={{ maxHeight: '260px', display: 'flex', justifyContent: 'center' }}>
              <Doughnut
                data={deptDoughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'right' } },
                }}
              />
            </div>
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#16a34a' }}>
              <CheckCircle size={32} style={{ margin: '0 auto 0.5rem' }} />
              <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>Zero active backlogs across all departments!</p>
            </div>
          )}
        </div>
      </div>

      {/* Tabular Details Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.75rem', color: '#0f172a' }}>
            Department Status & SLA Breakdown
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {pendingCounts?.byDepartment?.map((dept) => (
              <div key={dept.departmentId} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong style={{ fontSize: '0.875rem', color: '#0f172a' }}>{dept.departmentName} ({dept.departmentCode})</strong>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '4px' }}>
                    {dept.urgentCount > 0 && <span className="badge priority-urgent">{dept.urgentCount} Urgent</span>}
                    {dept.highCount > 0 && <span className="badge priority-high">{dept.highCount} High</span>}
                    <span className="badge priority-medium">{dept.mediumCount || 0} Med</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700, color: dept.totalPending > 0 ? '#b45309' : '#16a34a' }}>
                    {dept.totalPending}
                  </span>
                  <span style={{ display: 'block', fontSize: '0.7rem', color: '#64748b' }}>active tickets</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.75rem', color: '#0f172a' }}>
            Pending Complaints by Category
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {pendingCounts?.byCategory?.slice(0, 8).map((cat) => (
              <div key={cat.category} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '0.5rem 0.65rem', background: '#f8fafc', borderRadius: '6px', border: '1px solid #f1f5f9' }}>
                <span style={{ color: '#334155' }}>{cat.category}</span>
                <strong style={{ color: '#0f172a' }}>{cat.count} open</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
