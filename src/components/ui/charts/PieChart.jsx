import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

export default function DonutChart({ data = [], className = '' }) {
  return (
    <div className={`my-3 flex flex-col items-center gap-5 sm:flex-row ${className}`}>
      <div className="relative flex h-48 w-48 shrink-0 items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsPieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={72}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((item) => (
                <Cell key={item.name} fill={item.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-surface-super-admin)',
                borderRadius: '8px',
                borderColor: 'var(--color-border-super-admin)',
                fontSize: '12px',
              }}
            />
          </RechartsPieChart>
        </ResponsiveContainer>
      </div>

      <ul className="w-full space-y-2 sm:max-w-xs">
        {data.map((item) => (
          <li
            key={item.name}
            className="flex items-center gap-3 rounded-lg px-2 py-2 text-xs"
          >
            <span className="flex items-center gap-2 text-ink-super-admin">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              {item.name}
            </span>
            <span className="font-bold text-ink-super-admin">{item.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}