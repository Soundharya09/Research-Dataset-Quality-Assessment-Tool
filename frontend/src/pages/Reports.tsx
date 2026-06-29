import { useSearchParams } from 'react-router-dom';
import { Download, FileText, FileJson, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import axios from '../lib/axios';
import { useAuth } from '../contexts/AuthContext';

export default function Reports() {
  const [searchParams] = useSearchParams();
  const datasetId = searchParams.get('id');
  const token = localStorage.getItem('token') || '';
  const { user } = useAuth();
  const userRole = user?.role || 'Researcher';

  if (!datasetId) return <div className="p-8 text-center text-slate-600 dark:text-slate-400">Please select a dataset to download reports.</div>;

  const handleDownload = async (format: string) => {
    try {
      const response = await axios.get(`/api/v1/report/${datasetId}/download/${format}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report_${datasetId}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(`Failed to download ${format} report`, err);
      alert(`Failed to download ${format.toUpperCase()} report.`);
    }
  };

  const PDFCard = () => (
    <button onClick={() => handleDownload('pdf')} className="block group w-full text-left">
      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl p-8 flex flex-col items-center justify-center rounded-3xl transition-all duration-300 border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl group-hover:border-red-500/50 group-hover:bg-slate-100 dark:bg-white/5 dark:group-hover:bg-white/10 dark:hover:bg-white/10 group-hover:shadow-[0_0_30px_rgba(239,68,68,0.15)] group-hover:-translate-y-1">
        <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
          <FileText className="w-8 h-8 text-red-400 drop-shadow-md" />
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white">Basic PDF Summary</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 text-center font-medium">Executive overview charts</p>
        <div className="mt-6 flex items-center text-red-400 font-bold bg-red-500/10 px-4 py-2 rounded-xl">
          <Download className="w-4 h-4 mr-2" /> Download
        </div>
      </div>
    </button>
  );

  const HTMLCard = () => (
    <button onClick={() => handleDownload('html')} className="block group w-full text-left">
      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl p-8 flex flex-col items-center justify-center rounded-3xl transition-all duration-300 border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl group-hover:border-blue-500/50 group-hover:bg-slate-100 dark:bg-white/5 dark:group-hover:bg-white/10 dark:hover:bg-white/10 group-hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] group-hover:-translate-y-1">
        <div className="w-16 h-16 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
          <FileText className="w-8 h-8 text-blue-400 drop-shadow-md" />
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white">Interactive HTML</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 text-center font-medium">Deep statistical web report</p>
        <div className="mt-6 flex items-center text-blue-400 font-bold bg-blue-500/10 px-4 py-2 rounded-xl">
          <Download className="w-4 h-4 mr-2" /> Download
        </div>
      </div>
    </button>
  );

  const CSVCard = () => (
    <button onClick={() => handleDownload('csv')} className="block group w-full text-left">
      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl p-8 flex flex-col items-center justify-center rounded-3xl transition-all duration-300 border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl group-hover:border-emerald-500/50 group-hover:bg-slate-100 dark:bg-white/5 dark:group-hover:bg-white/10 dark:hover:bg-white/10 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.15)] group-hover:-translate-y-1">
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
          <FileSpreadsheet className="w-8 h-8 text-emerald-400 drop-shadow-md" />
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white">Raw CSV Extract</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 text-center font-medium">Full row-level issue data</p>
        <div className="mt-6 flex items-center text-emerald-400 font-bold bg-emerald-500/10 px-4 py-2 rounded-xl">
          <Download className="w-4 h-4 mr-2" /> Download
        </div>
      </div>
    </button>
  );

  const JSONCard = () => (
    <button onClick={() => handleDownload('json')} className="block group w-full text-left">
      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl p-8 flex flex-col items-center justify-center rounded-3xl transition-all duration-300 border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl group-hover:border-yellow-500/50 group-hover:bg-slate-100 dark:bg-white/5 dark:group-hover:bg-white/10 dark:hover:bg-white/10 group-hover:shadow-[0_0_30px_rgba(234,179,8,0.15)] group-hover:-translate-y-1">
        <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
          <FileJson className="w-8 h-8 text-yellow-400 drop-shadow-md" />
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white">JSON Schema</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 text-center font-medium">API integration & health logs</p>
        <div className="mt-6 flex items-center text-yellow-400 font-bold bg-yellow-500/10 px-4 py-2 rounded-xl">
          <Download className="w-4 h-4 mr-2" /> Download
        </div>
      </div>
    </button>
  );

  const AuditCard = () => (
    <button onClick={() => alert('Downloading Global Audit...')} className="block group w-full text-left">
      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl p-8 flex flex-col items-center justify-center rounded-3xl transition-all duration-300 border border-purple-500/30 shadow-lg dark:shadow-2xl group-hover:border-purple-500/50 group-hover:bg-slate-100 dark:bg-white/5 dark:group-hover:bg-white/10 dark:hover:bg-white/10 group-hover:shadow-[0_0_30px_rgba(168,85,247,0.15)] group-hover:-translate-y-1">
        <div className="w-16 h-16 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
          <ShieldCheck className="w-8 h-8 text-purple-400 drop-shadow-md" />
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white">Global Compliance Audit</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 text-center font-medium">System-wide usage report</p>
        <div className="mt-6 flex items-center text-purple-400 font-bold bg-purple-500/10 px-4 py-2 rounded-xl">
          <Download className="w-4 h-4 mr-2" /> Download
        </div>
      </div>
    </button>
  );

  return (
    <div className="space-y-8 relative pb-12">
      <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none -z-10" />

      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Download Reports</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Export your quality assessment results.</p>
        </div>
        <div className="px-4 py-1.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          {userRole} Access
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {userRole === 'Researcher' && (
          <>
            <PDFCard />
          </>
        )}

        {userRole === 'Data Analyst' && (
          <>
            <HTMLCard />
            <CSVCard />
          </>
        )}

        {userRole === 'Data Engineer' && (
          <>
            <JSONCard />
            <CSVCard />
          </>
        )}

        {userRole === 'Administrator' && (
          <>
            <PDFCard />
            <HTMLCard />
            <CSVCard />
            <JSONCard />
            <AuditCard />
          </>
        )}
      </div>
    </div>
  );
}
