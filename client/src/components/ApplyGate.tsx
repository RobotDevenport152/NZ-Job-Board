import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { useAuth } from '../context/AuthContext';
import { applyToJob } from '../api/applications';

interface ApplyGateProps {
  jobId: string;
  jobTitle: string;
}

type State = 'idle' | 'loading' | 'success' | 'ineligible' | 'already_applied' | 'no_profile';

export function ApplyGate({ jobId, jobTitle }: ApplyGateProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState<State>('idle');
  const [ineligibleReason, setIneligibleReason] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [showNote, setShowNote] = useState(false);

  if (!user) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
        <p className="text-sm text-gray-600 mb-3">Log in to check your eligibility and apply.</p>
        <button
          onClick={() => navigate('/login')}
          className="w-full bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          Log in to apply
        </button>
        <p className="mt-3 text-center text-xs text-gray-400">
          New?{' '}
          <Link to="/register" className="text-indigo-500 hover:underline">Create account</Link>
        </p>
      </div>
    );
  }

  if (user.role === 'employer') {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
        <p className="text-sm text-gray-500">Switch to a candidate account to apply.</p>
      </div>
    );
  }

  if (state === 'success') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-5">
        <div className="flex items-center gap-2 text-green-700 font-medium">
          <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Application submitted!
        </div>
        <p className="mt-1 text-sm text-green-600">Your application for <strong>{jobTitle}</strong> has been sent.</p>
        <Link to="/candidate/applications" className="mt-3 block text-sm text-green-700 hover:underline">
          View my applications →
        </Link>
      </div>
    );
  }

  if (state === 'already_applied') {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <p className="text-sm font-medium text-blue-700">You have already applied for this role.</p>
        <Link to="/candidate/applications" className="mt-2 block text-sm text-blue-600 hover:underline">
          View my applications →
        </Link>
      </div>
    );
  }

  if (state === 'no_profile') {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
        <p className="text-sm font-medium text-amber-800 mb-3">Complete your profile before applying.</p>
        <Link
          to="/candidate/profile"
          className="block w-full text-center bg-amber-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-amber-700 transition-colors"
        >
          Set up profile
        </Link>
      </div>
    );
  }

  if (state === 'ineligible') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-5">
        <div className="flex items-start gap-2 mb-2">
          <svg className="w-5 h-5 text-red-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="text-sm font-medium text-red-700">Not eligible for this role</p>
            <p className="mt-1 text-sm text-red-600">{ineligibleReason}</p>
          </div>
        </div>
        <Link
          to="/jobs?visaFilter=SPONSORSHIP"
          className="mt-2 block text-sm text-red-600 hover:underline"
        >
          Find sponsorship-eligible roles →
        </Link>
      </div>
    );
  }

  const handleApply = async () => {
    setState('loading');
    try {
      await applyToJob(jobId, coverNote || undefined);
      setState('success');
    } catch (err) {
      const axiosErr = err as AxiosError<{ error: string }>;
      const status = axiosErr.response?.status;
      const message = axiosErr.response?.data?.error ?? 'Something went wrong. Please try again.';

      if (status === 403) {
        setIneligibleReason(message);
        setState('ineligible');
      } else if (status === 409) {
        setState('already_applied');
      } else if (status === 400) {
        setState('no_profile');
      } else {
        setState('idle');
      }
    }
  };

  return (
    <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-5">
      <p className="text-sm text-indigo-700 mb-3">Apply to this role — your profile will be sent to the employer.</p>
      {showNote ? (
        <div className="mb-3">
          <textarea
            value={coverNote}
            onChange={(e) => setCoverNote(e.target.value)}
            maxLength={2000}
            rows={4}
            placeholder="Optional: add a cover note for the employer…"
            className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white resize-none"
          />
          <p className="text-right text-xs text-indigo-400">{coverNote.length}/2000</p>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowNote(true)}
          className="mb-3 text-xs text-indigo-500 hover:underline"
        >
          + Add a cover note
        </button>
      )}
      <button
        onClick={handleApply}
        disabled={state === 'loading'}
        className="w-full bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {state === 'loading' ? 'Submitting…' : 'Apply now'}
      </button>
    </div>
  );
}
