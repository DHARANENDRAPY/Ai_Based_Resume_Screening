import React, { useState, useRef } from 'react';
import { FileText, FileDown, CheckCircle2, XCircle, Loader } from 'lucide-react';
import { cn } from '../../utils/cn';
import { api } from '../../services/api';

const playSuccessSound = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {
    console.log('Audio play failed', e);
  }
};

const ResumeUpload = ({ activeJobId, jobs, onUploaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadQueue, setUploadQueue] = useState([]); // [{ file, status: 'pending'|'uploading'|'done'|'error' }]
  const [selectedJobId, setSelectedJobId] = useState(activeJobId || '');
  
  // Animation State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalyzingName, setCurrentAnalyzingName] = useState('');
  const [analyzeProgress, setAnalyzeProgress] = useState(0);

  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);

  React.useEffect(() => {
    if (activeJobId && !selectedJobId) {
      setSelectedJobId(activeJobId);
    }
  }, [activeJobId]);

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };

  const queueFiles = (files) => {
    const newEntries = Array.from(files)
      .filter(f => f.name.endsWith('.pdf') || f.name.endsWith('.docx'))
      .map(f => ({ file: f, status: 'pending', name: f.name }));
    setUploadQueue(prev => [...prev, ...newEntries]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length > 0) queueFiles(e.dataTransfer.files);
  };

  const handleFileSelect = (e) => {
    if (e.target.files?.length > 0) queueFiles(e.target.files);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (folderInputRef.current) folderInputRef.current.value = '';
  };

  const chunkArray = (array, size) => {
    const chunked = [];
    for (let i = 0; i < array.length; i += size) {
      chunked.push(array.slice(i, i + size));
    }
    return chunked;
  };

  const handleAnalyzeAll = async () => {
    if (!selectedJobId) { alert('Please select a Job Opening first.'); return; }
    if (uploadQueue.filter(q => q.status === 'pending').length === 0) { alert('No pending files to upload.'); return; }

    const batchId = 'batch_' + Date.now();
    
    // Start Overlay Animation
    setIsAnalyzing(true);
    setCurrentAnalyzingName('Initializing engine...');
    setAnalyzeProgress(0);

    const pendingIndices = uploadQueue.map((q, i) => q.status === 'pending' ? i : -1).filter(i => i !== -1);
    const totalToAnalyze = pendingIndices.length;
    let completedCount = 0;

    // Concurrency limit: 5 resumes at a time
    const chunks = chunkArray(pendingIndices, 5);

    for (const chunk of chunks) {
      await Promise.all(chunk.map(async (i) => {
        const item = uploadQueue[i];
        
        setUploadQueue(prev => prev.map((q, idx) => idx === i ? { ...q, status: 'uploading' } : q));
        setCurrentAnalyzingName(`Scanning ${item.name}...`);

        try {
          await api.uploadResume(item.file, selectedJobId, '', '', batchId);
          setUploadQueue(prev => prev.map((q, idx) => idx === i ? { ...q, status: 'done' } : q));
        } catch (err) {
          setUploadQueue(prev => prev.map((q, idx) => idx === i ? { ...q, status: 'error' } : q));
        }

        completedCount++;
        setAnalyzeProgress(Math.floor((completedCount / totalToAnalyze) * 100));
      }));
    }

    // Finish Animation & Sound
    setCurrentAnalyzingName('Screening complete!');
    setAnalyzeProgress(100);
    playSuccessSound();
    
    setTimeout(() => {
      setIsAnalyzing(false);
      // Clean up done/error from queue (optional, or let user see them)
      if (onUploaded) onUploaded(batchId);
    }, 1000);
  };

  const pendingCount = uploadQueue.filter(q => q.status === 'pending').length;

  return (
    <div className="flex flex-col gap-md relative">
      
      {/* ── LIVE SCANNING OVERLAY ── */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-3xl p-8 max-w-sm w-full shadow-2xl flex flex-col items-center">
            
            <div className="w-24 h-24 mb-6 relative">
               <div className="absolute inset-0 rounded-full border-4 border-indigo-100"></div>
               <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" style={{animationDuration:'1.5s'}}></div>
               <div className="absolute inset-0 rounded-full border-4 border-purple-400 border-b-transparent animate-spin" style={{animationDuration:'2s', animationDirection:'reverse', transform:'scale(0.75)'}}></div>
               <div className="absolute inset-0 flex items-center justify-center text-indigo-500">
                 <FileText size={32} className="animate-pulse" />
               </div>
            </div>
            
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Analyzing Resumes</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg px-4 py-2 w-full mb-6 flex items-center justify-center">
              <p className="font-mono text-xs text-indigo-600 dark:text-indigo-400 truncate w-full text-center">
                {currentAnalyzingName}
              </p>
            </div>
            
            <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 mb-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-300 ease-out rounded-full" 
                style={{ width: `${analyzeProgress}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{analyzeProgress}% Complete</p>
          </div>
        </div>
      )}

      {/* Job selector */}
      {jobs && jobs.length > 0 && (
        <div className="flex items-center gap-2">
          <label className="font-label-sm text-label-sm text-on-surface-variant shrink-0">Score against:</label>
          <select
            value={selectedJobId}
            onChange={e => setSelectedJobId(e.target.value)}
            className="flex-1 bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-1.5 font-body-md text-body-md text-on-surface focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="" disabled>Select a Job Opening</option>
            {jobs.map(job => <option key={job.id} value={job.id}>{job.title}</option>)}
          </select>
        </div>
      )}

      {/* Drop zone */}
      {!jobs || jobs.length === 0 ? (
        <div className="bg-error-container/20 border border-error/50 text-error p-6 rounded-xl flex flex-col items-center justify-center text-center h-32">
          <p className="font-label-md text-label-md mb-1">No Job Openings Found</p>
          <p className="font-caption text-caption">Please go to the "Job Openings" page to create a job before uploading resumes.</p>
        </div>
      ) : (
        <div
          className={cn(
            'bg-surface-container-lowest rounded-xl p-lg ambient-shadow border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center h-32',
            isDragging ? 'border-primary bg-primary-fixed/10 scale-[1.02]' : 'border-surface-variant hover:bg-surface-bright'
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex gap-2 text-primary mb-2">
            <FileText size={28} />
            <FileDown size={28} />
          </div>
          <p className="font-label-md text-label-md text-on-surface">Drag & Drop Resumes</p>
          <p className="font-caption text-caption text-on-surface-variant mb-2">Supports PDF, DOCX</p>
          
          <div className="flex gap-4 items-center mt-1">
            <button 
              className="text-primary hover:text-primary-fixed font-label-md text-label-md bg-primary/10 px-3 py-1.5 rounded-md hover:bg-primary/20 transition-colors"
              onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
            >
              Browse Files
            </button>
            <span className="text-on-surface-variant text-sm">or</span>
            <button 
              className="text-tertiary hover:text-tertiary-fixed font-label-md text-label-md bg-tertiary/10 px-3 py-1.5 rounded-md hover:bg-tertiary/20 transition-colors"
              onClick={(e) => { e.stopPropagation(); folderInputRef.current?.click(); }}
            >
              Browse Folder
            </button>
          </div>

          <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.docx" multiple onChange={handleFileSelect} />
          <input ref={folderInputRef} type="file" className="hidden" webkitdirectory="true" directory="true" multiple onChange={handleFileSelect} />
        </div>
      )}

      {/* Queue list */}
      {uploadQueue.length > 0 && (
        <div className="space-y-1 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
          {uploadQueue.map((item, i) => (
            <div key={i} className={cn(
              "flex items-center justify-between p-2.5 rounded-lg border text-sm transition-colors",
              item.status === 'done' ? "bg-tertiary-container/20 border-tertiary/20" :
              item.status === 'error' ? "bg-error-container/20 border-error/20" :
              item.status === 'uploading' ? "bg-primary-container/20 border-primary/20" :
              "bg-surface-container-low border-surface-variant"
            )}>
              <div className="flex items-center gap-2 truncate">
                <FileText size={16} className={cn(
                  "shrink-0",
                  item.status === 'done' ? "text-tertiary" : item.status === 'error' ? "text-error" : "text-on-surface-variant"
                )} />
                <span className="font-caption text-caption text-on-surface truncate">{item.name}</span>
              </div>
              <div className="shrink-0 ml-3 flex items-center">
                {item.status === 'pending' && <span className="font-caption text-caption text-on-surface-variant px-2 bg-surface-variant/30 rounded-full">Queued</span>}
                {item.status === 'uploading' && <div className="flex items-center gap-1.5 text-primary"><Loader size={14} className="animate-spin" /><span className="text-xs font-medium">Scanning...</span></div>}
                {item.status === 'done' && <CheckCircle2 size={18} className="text-tertiary" />}
                {item.status === 'error' && <XCircle size={18} className="text-error" />}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Analyze button */}
      {pendingCount > 0 && (
        <button
          onClick={handleAnalyzeAll}
          disabled={isAnalyzing}
          className="w-full bg-primary hover:bg-surface-tint text-on-primary font-label-md text-label-md py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50 disabled:active:scale-100"
        >
          {isAnalyzing ? <Loader size={20} className="animate-spin" /> : <FileDown size={20} />}
          {isAnalyzing ? 'Processing...' : `Analyze ${pendingCount} Resume${pendingCount > 1 ? 's' : ''}`}
        </button>
      )}
    </div>
  );
};

export default ResumeUpload;
