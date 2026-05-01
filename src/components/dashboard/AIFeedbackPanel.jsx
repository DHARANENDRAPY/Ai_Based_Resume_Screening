import React, { useState, useEffect } from 'react';
import { RefreshCw, Send, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { api } from '../../services/api';
import { cn } from '../../utils/cn';

const AIFeedbackPanel = ({ candidate }) => {
  const [activeTab, setActiveTab]       = useState('selection');
  const [emailContent, setEmailContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending]       = useState(false);
  const [sendStatus, setSendStatus]     = useState(null); // 'success' | 'error' | null
  const [sendError, setSendError]       = useState('');

  // Reset when candidate changes
  useEffect(() => {
    setEmailContent('');
    setSendStatus(null);
    setSendError('');
  }, [candidate]);

  const handleGenerate = async () => {
    if (!candidate) return;
    setIsGenerating(true);
    setEmailContent('');
    setSendStatus(null);
    setSendError('');
    try {
      const result = await api.generateFeedback(candidate.id, activeTab);
      setEmailContent(result.email_body || result.feedback || 'Could not generate email.');
    } catch {
      setEmailContent('Error connecting to AI. Please make sure the backend is running.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!candidate || !emailContent) return;
    if (!candidate.email) {
      setSendStatus('error');
      setSendError('This candidate has no email address. The resume may not have contained one.');
      return;
    }
    setIsSending(true);
    setSendStatus(null);
    setSendError('');
    try {
      const subject = activeTab === 'selection'
        ? `Congratulations! You've been selected — HireAI`
        : `Update on Your Application — HireAI`;
      const res = await api.sendEmail(candidate.email, subject, emailContent);
      setSendStatus('success');
    } catch (err) {
      setSendStatus('error');
      // Try to extract the backend error message
      const msg = err?.response?.data?.error || err?.message || 'Unknown error occurred.';
      setSendError(msg);
    } finally {
      setIsSending(false);
    }
  };

  if (!candidate) return null;

  return (
    <div className="bg-surface-container-lowest rounded-xl p-lg ambient-shadow border border-surface-variant animate-in fade-in slide-in-from-bottom-4 duration-300">

      {/* Tab Header */}
      <div className="border-b border-surface-variant pb-sm mb-sm flex gap-4">
        <button
          onClick={() => setActiveTab('selection')}
          className={cn(
            'font-label-md text-label-md pb-1 transition-colors',
            activeTab === 'selection'
              ? 'text-primary border-b-2 border-primary'
              : 'text-on-surface-variant hover:text-on-surface'
          )}
        >
          Selection Email
        </button>
        <button
          onClick={() => setActiveTab('rejection')}
          className={cn(
            'font-label-md text-label-md pb-1 transition-colors',
            activeTab === 'rejection'
              ? 'text-error border-b-2 border-error'
              : 'text-on-surface-variant hover:text-on-surface'
          )}
        >
          Rejection Email
        </button>
      </div>

      {/* Candidate email indicator */}
      <div className="mb-sm flex items-center gap-2">
        <span className="font-caption text-caption text-on-surface-variant">To:</span>
        {candidate.email ? (
          <span className="font-caption text-caption text-primary bg-primary-container/30 px-2 py-0.5 rounded-full">
            {candidate.email}
          </span>
        ) : (
          <span className="font-caption text-caption text-error flex items-center gap-1">
            <AlertTriangle size={12} /> No email found in resume
          </span>
        )}
      </div>

      {/* Generate Button */}
      {!emailContent && !isGenerating && (
        <div className="flex justify-center py-4">
          <button
            onClick={handleGenerate}
            className="bg-primary text-on-primary font-label-md text-label-md px-6 py-2 rounded-lg hover:bg-surface-tint transition-colors flex items-center gap-2"
          >
            <RefreshCw size={18} />
            Generate {activeTab === 'selection' ? 'Selection' : 'Rejection'} Email
          </button>
        </div>
      )}

      {/* Spinner */}
      {isGenerating && (
        <div className="flex flex-col items-center py-6 text-on-surface-variant gap-2">
          <RefreshCw size={24} className="animate-spin text-primary" />
          <p className="font-body-md text-body-md">AI is drafting email...</p>
        </div>
      )}

      {/* Email Textarea */}
      {emailContent && !isGenerating && (
        <div className="mb-md">
          <textarea
            className="w-full h-36 rounded-lg border border-surface-variant p-sm font-body-md text-body-md text-on-surface bg-surface-bright outline-none resize-none text-sm focus:ring-2 focus:ring-primary"
            value={emailContent}
            onChange={(e) => setEmailContent(e.target.value)}
            placeholder="AI generated email..."
          />
        </div>
      )}

      {/* Status Messages */}
      {sendStatus === 'success' && (
        <div className="flex items-center gap-2 text-tertiary mb-sm font-label-sm text-label-sm">
          <CheckCircle size={16} /> Email sent successfully to {candidate.email}!
        </div>
      )}
      {sendStatus === 'error' && (
        <div className="mb-sm p-sm rounded-lg bg-error-container/30 border border-error/20">
          <div className="flex items-center gap-2 text-error font-label-sm text-label-sm mb-1">
            <XCircle size={16} /> Failed to send email
          </div>
          {sendError && (
            <p className="font-caption text-caption text-on-error-container text-xs leading-relaxed">
              {sendError}
            </p>
          )}
        </div>
      )}

      {/* Action Buttons */}
      {emailContent && !isGenerating && (
        <div className="flex gap-2">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex-1 bg-surface-container-lowest border border-outline hover:bg-surface-container-low text-on-surface font-label-md text-label-md py-sm px-md rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw size={18} className={cn(isGenerating && 'animate-spin')} />
            Regenerate
          </button>
          <button
            onClick={handleSend}
            disabled={isSending}
            title={!candidate.email ? 'No email found in resume' : 'Send email'}
            className="flex-1 bg-primary hover:bg-surface-tint text-on-primary font-label-md text-label-md py-sm px-md rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Send size={18} />
            {isSending ? 'Sending...' : 'Approve & Send'}
          </button>
        </div>
      )}
    </div>
  );
};

export default AIFeedbackPanel;
