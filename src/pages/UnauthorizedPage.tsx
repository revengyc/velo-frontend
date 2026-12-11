import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-20 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h1 className="mt-4 text-xl font-bold text-slate-900">Access Restricted</h1>
      <p className="mt-1 text-sm text-slate-600">
        You do not have permission to view this page.
      </p>
      <Link
        to="/"
        className="mt-5 rounded-lg bg-[#673DE6] px-4 py-2 text-sm font-medium text-white hover:bg-[#5730cc]"
      >
        Return to events
      </Link>
    </div>
  );
}
