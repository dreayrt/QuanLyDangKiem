import React from 'react';

const StatCard = ({ title, value, icon, trend, color = 'var(--primary-accent)' }) => {
  return (
    <div className="glass-card flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500, margin: 0 }}>
          {title}
        </h4>
        <div style={{ 
          width: 40, height: 40, borderRadius: '10px', 
          background: `rgba(${color}, 0.1)`, 
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: color
        }}>
          {icon}
        </div>
      </div>
      
      <div>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>{value}</h2>
        {trend && (
          <p style={{ 
            fontSize: '0.75rem', 
            marginTop: '0.5rem', 
            margin: 0,
            color: trend.isPositive ? 'var(--success)' : 'var(--danger)',
            display: 'flex', alignItems: 'center', gap: '0.25rem'
          }}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}% so với tháng trước
          </p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
