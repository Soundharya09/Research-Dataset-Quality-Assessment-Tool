import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from '../lib/axios';
import { UploadCloud, File, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function UploadPage() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [datasetName, setDatasetName] = useState('');
  const navigate = useNavigate();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    
    if (!datasetName) {
      setError("Please provide a dataset name before uploading.");
      return;
    }

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', datasetName);

    try {
      // Assuming a mock token for now since auth flow isn't fully wired in UI yet
      const token = localStorage.getItem('token') || ''; 
      
      const response = await axios.post('/api/v1/datasets/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Redirect to overview or profiling
      navigate(`/app/profiling?id=${response.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || "An error occurred during upload.");
    } finally {
      setUploading(false);
    }
  }, [datasetName, navigate]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/json': ['.json'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/x-hdf': ['.hdf5', '.h5'],
      'application/vnd.apache.parquet': ['.parquet']
    },
    maxFiles: 1
  });

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Upload Dataset</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Upload your research data for automated quality assessment.</p>
      </div>

      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl p-8">
        <div className="mb-6">
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Dataset Name</label>
          <input 
            type="text" 
            value={datasetName}
            onChange={(e) => setDatasetName(e.target.value)}
            className="w-full px-4 py-3 border border-slate-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-500 transition-all outline-none"
            placeholder="e.g. Clinical Trial Patient Data Q3"
          />
        </div>

        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300
            ${isDragActive ? 'border-blue-500 bg-blue-500/10 shadow-[inset_0_0_20px_rgba(59,130,246,0.1)]' : 'border-slate-200 dark:border-white/10 hover:border-blue-500/50 hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10'}
            ${uploading ? 'opacity-50 pointer-events-none' : ''}
          `}
        >
          <input {...getInputProps()} />
          <UploadCloud className={`w-16 h-16 mx-auto mb-4 transition-colors ${isDragActive ? 'text-blue-400' : 'text-slate-500'}`} />
          <p className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">
            {isDragActive ? "Drop the file here..." : "Drag & drop your dataset here"}
          </p>
          <p className="text-sm text-slate-500 mb-8 font-medium">
            Supports CSV, JSON, XLSX, Parquet, and HDF5 up to 500MB.
          </p>
          <button className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white px-6 py-2.5 rounded-xl font-bold hover:bg-slate-300 dark:hover:bg-white/10 transition-colors shadow-sm">
            Select File
          </button>
        </div>

        {error && (
          <div className="mt-6 bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center font-medium">
            <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {uploading && (
          <div className="mt-6 flex items-center justify-center text-blue-400 p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-400 mr-3"></div>
            <p className="font-bold">Uploading and processing dataset...</p>
          </div>
        )}
      </div>
    </div>
  );
}
