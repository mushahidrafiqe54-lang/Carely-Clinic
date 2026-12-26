import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Mail,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import type { PatientLoginRecord } from '../../types';

const STATUS_BADGE: Record<PatientLoginRecord['status'], string> = {
  'Signed In': 'bg-[#E3ECE5] text-[#1D3729]',
  'Pending Verification': 'bg-amber-100 text-amber-800',
};

function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function AdminLoginsSection() {
  const { patientLogins, deletePatientLogin } = useClinicData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PatientLoginRecord['status']>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const signedInCount = useMemo(
    () => patientLogins.filter((p) => p.status === 'Signed In').length,
    [patientLogins]
  );
  const pendingCount = useMemo(
    () => patientLogins.filter((p) => p.status === 'Pending Verification').length,
    [patientLogins]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patientLogins.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.email.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        (item.phone ?? '').toLowerCase().includes(q)
      );
    });
  }, [patientLogins, statusFilter, search]);

  const handleCopyEmail = async (id: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const handleExportCsv = () => {
    if (patientLogins.length === 0) return;
    const headers = ['Patient Name', 'Email Address', 'Phone', 'Status', 'Logins', 'Last Activity'];
    const rows = patientLogins.map((p) => [
      escapeCsvCell(p.fullName),
      escapeCsvCell(p.email),
      escapeCsvCell(p.phone ?? ''),
      escapeCsvCell(p.status),
      escapeCsvCell(String(p.loginCount)),
      escapeCsvCell(formatDateTime(p.lastLoginAt)),
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `clinic-patient-logins-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1813]">
            Patient Logins &amp; Emails
          </h1>
          <p className="text-[13.5px] text-[#526158]">
            View every patient email that signs in or creates an account on the website Login page.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={patientLogins.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export Emails CSV</span>
        </button>
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#DCE3DD] p-5 flex items-center gap-4 shadow-xs">
          <span className="w-11 h-11 rounded-full bg-[#1D3729] text-white flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[12.5px] font-medium text-[#526158]">Total Patient Emails</p>
            <p className="text-[24px] font-bold text-[#0F1813] leading-tight tabular-nums">
              {patientLogins.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE3DD] p-5 flex items-center gap-4 shadow-xs">
          <span className="w-11 h-11 rounded-full bg-[#E3ECE5] text-[#1D3729] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[12.5px] font-medium text-[#526158]">Signed In Accounts</p>
            <p className="text-[24px] font-bold text-[#0F1813] leading-tight tabular-nums">
              {signedInCount}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE3DD] p-5 flex items-center gap-4 shadow-xs">
          <span className="w-11 h-11 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[12.5px] font-medium text-[#526158]">Pending Verification</p>
            <p className="text-[24px] font-bold text-[#0F1813] leading-tight tabular-nums">
              {pendingCount}
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-[#DCE3DD] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Signed In', 'Pending Verification'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-2 rounded-xl text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-[#1D3729] text-white'
                  : 'bg-[#F6F7F4] text-[#526158] hover:bg-[#EDF3EE] hover:text-[#1D3729]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#6F8877] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search email, name, or phone..."
            className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-[#F6F7F4] border border-[#DCE3DD] focus:bg-white focus:border-[#1D3729] focus:outline-none text-[13px] text-[#0F1813]"
          />
        </div>
      </div>

      {/* Patient Logins Table */}
      <div className="bg-white rounded-2xl border border-[#DCE3DD] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="bg-[#EDF3EE] text-[#526158] text-[12px] uppercase tracking-[0.03em]">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Patient Name</th>
                <th className="px-4 py-3.5 font-semibold">Email Address</th>
                <th className="px-4 py-3.5 font-semibold">Phone</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-4 py-3.5 font-semibold">Logins</th>
                <th className="px-4 py-3.5 font-semibold">Last Activity</th>
                <th className="px-5 py-3.5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3F0]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#F6F7F4]">
                  <td className="px-5 py-3.5 font-semibold text-[#0F1813] whitespace-nowrap">
                    {item.fullName}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#6F8877] shrink-0" />
                      <span className="font-medium text-[#1D3729]">{item.email}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(item.id, item.email)}
                        title="Copy email address"
                        className="p-1 rounded-md hover:bg-[#E3ECE5] text-[#526158] hover:text-[#1D3729] cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3.5 h-3.5 text-[#1D3729]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[#526158] tabular-nums whitespace-nowrap">
                    {item.phone || '—'}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${
                        STATUS_BADGE[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[#0F1813] font-semibold tabular-nums whitespace-nowrap">
                    {item.loginCount}
                  </td>
                  <td className="px-4 py-3.5 text-[#526158] tabular-nums whitespace-nowrap">
                    {formatDateTime(item.lastLoginAt)}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => deletePatientLogin(item.id)}
                      aria-label={`Remove ${item.email}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#526158]">
                    {patientLogins.length === 0
                      ? 'No patient logins yet. When someone signs in or creates an account on the Login page, their email will appear here automatically.'
                      : 'No matching patient emails found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[12.5px] text-[#526158] px-1">
        <ShieldCheck className="w-4 h-4 text-[#1D3729] shrink-0" />
        <span>
          Patient emails and sign-in timestamps are recorded here for clinic follow-up; passwords are never stored or visible.
        </span>
      </div>
    </div>
  );
}
