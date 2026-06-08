import React from 'react';

const LoadingSkeleton = ({ type = 'card', count = 3 }) => {
  const PulseItem = () => (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-4 w-24 bg-slate-800 rounded"></div>
        <div className="h-8 w-8 bg-slate-800 rounded-full"></div>
      </div>
      <div className="space-y-2">
        <div className="h-8 w-16 bg-slate-800 rounded"></div>
        <div className="h-3 w-36 bg-slate-800 rounded"></div>
      </div>
    </div>
  );

  const TableSkeleton = () => (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden animate-pulse">
      <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
        <div className="h-5 w-32 bg-slate-800 rounded"></div>
        <div className="h-8 w-24 bg-slate-800 rounded"></div>
      </div>
      <div className="p-6 space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex justify-between items-center py-3 border-b border-slate-850 last:border-b-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-slate-800 rounded-full"></div>
              <div className="space-y-2">
                <div className="h-4 w-32 bg-slate-800 rounded"></div>
                <div className="h-3 w-20 bg-slate-800 rounded"></div>
              </div>
            </div>
            <div className="h-4 w-24 bg-slate-800 rounded"></div>
            <div className="h-4 w-16 bg-slate-800 rounded"></div>
            <div className="h-6 w-20 bg-slate-855 rounded-full"></div>
          </div>
        ))}
      </div>
    </div>
  );

  const DashboardSkeleton = () => (
    <div className="space-y-6 w-full">
      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <PulseItem />
        <PulseItem />
        <PulseItem />
        <PulseItem />
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 h-96 animate-pulse flex flex-col justify-between">
          <div className="h-5 w-48 bg-slate-800 rounded"></div>
          <div className="h-64 w-full bg-slate-800/40 rounded flex items-end justify-between p-4 gap-2">
            <div className="h-1/3 w-12 bg-slate-850 rounded"></div>
            <div className="h-2/3 w-12 bg-slate-850 rounded"></div>
            <div className="h-4/5 w-12 bg-slate-850 rounded"></div>
            <div className="h-1/2 w-12 bg-slate-850 rounded"></div>
            <div className="h-3/4 w-12 bg-slate-850 rounded"></div>
          </div>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 h-96 animate-pulse space-y-4">
          <div className="h-5 w-36 bg-slate-800 rounded"></div>
          <div className="h-44 w-44 bg-slate-850 rounded-full mx-auto flex items-center justify-center">
            <div className="h-32 w-32 bg-slate-900 rounded-full"></div>
          </div>
          <div className="space-y-2">
            <div className="h-4 w-full bg-slate-800 rounded"></div>
            <div className="h-4 w-2/3 bg-slate-800 rounded"></div>
          </div>
        </div>
      </div>
    </div>
  );

  const ProfileSkeleton = () => (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 animate-pulse space-y-8">
      <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-800">
        <div className="h-24 w-24 bg-slate-800 rounded-full"></div>
        <div className="space-y-2 text-center sm:text-left">
          <div className="h-6 w-48 bg-slate-800 rounded"></div>
          <div className="h-4 w-32 bg-slate-800 rounded"></div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-24 bg-slate-800 rounded"></div>
            <div className="h-10 w-full bg-slate-800 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );

  switch (type) {
    case 'dashboard':
      return <DashboardSkeleton />;
    case 'table':
      return <TableSkeleton />;
    case 'profile':
      return <ProfileSkeleton />;
    case 'card':
    default:
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(count)].map((_, idx) => (
            <PulseItem key={idx} />
          ))}
        </div>
      );
  }
};

export default LoadingSkeleton;
