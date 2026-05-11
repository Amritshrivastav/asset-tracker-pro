import React from 'react';

export default function StatCard({ title, value, sub, subPositive, icon: Icon, iconColor = 'text-brand-500', iconBg = 'bg-brand-500/10' }) {
    return (
        <div className="card flex items-start gap-4">
            {Icon && (
                <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-5 h-5 ${iconColor}`} />
                </div>
            )}
            <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 dark:text-dark-text font-medium uppercase tracking-wide">{title}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5 truncate">{value}</p>
                {sub !== undefined && (
                    <p className={`text-xs mt-0.5 font-medium ${subPositive === true ? 'text-emerald-500' : subPositive === false ? 'text-red-500' : 'text-gray-500 dark:text-dark-text'}`}>
                        {sub}
                    </p>
                )}
            </div>
        </div>
    );
}
