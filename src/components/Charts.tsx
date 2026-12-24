import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { HistoryPoint } from '../types'

interface ChartProps {
  history: HistoryPoint[]
}

export function ThermalHistoryChart({ history }: ChartProps) {
  return (
    <div className="chart-wrap" aria-label="Winding temperature history">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={history} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="temperatureFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ffffff" stopOpacity={0.34} />
              <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#30363d" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: '#78818b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[20, 130]}
            tick={{ fill: '#78818b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: '#14171b',
              border: '1px solid #343a42',
              borderRadius: 12,
              color: '#e8ecf0',
            }}
          />
          <Area
            type="monotone"
            dataKey="windingTemperatureC"
            name="Winding °C"
            stroke="#ffffff"
            strokeWidth={2}
            fill="url(#temperatureFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function EfficiencyHistoryChart({ history }: ChartProps) {
  return (
    <div className="chart-wrap" aria-label="Efficiency and loss history">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={history} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="#30363d" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: '#78818b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: '#78818b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: '#14171b',
              border: '1px solid #343a42',
              borderRadius: 12,
              color: '#e8ecf0',
            }}
          />
          <Line
            type="monotone"
            dataKey="efficiencyPercent"
            name="Efficiency %"
            stroke="#d4d4d4"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
