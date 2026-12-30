import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const TOOLTIP = {
  contentStyle: { background: '#242a30', border: 'none', borderRadius: 10, color: '#f5f7f9', fontSize: 13 },
  itemStyle: { color: '#f5f7f9' },
  cursor: { stroke: '#98a2ad', strokeWidth: 1 },
}

export interface TrendPoint {
  id: string
  label: string
  rating: number
}

export function TrendChart({ points, name }: { points: TrendPoint[]; name: string }) {
  const labels = new Map(points.map((point) => [point.id, point.label]))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="#2a3037" vertical={false} />
        <XAxis dataKey="id" hide />
        <YAxis domain={[(low: number) => Math.floor(low / 2) * 2, 10]} ticks={[2, 4, 6, 8, 10]} width={28} axisLine={false} tickLine={false} />
        <Tooltip {...TOOLTIP} labelFormatter={(id) => labels.get(String(id))} />
        <Line type="linear" dataKey="rating" name={name} stroke="#c98f00" strokeWidth={2} dot={{ r: 4, fill: '#c98f00', strokeWidth: 0 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export interface RivalPoint {
  id: string
  label: string
  us: number
  them: number | null
}

export function RivalsChart({ points, us, them }: { points: RivalPoint[]; us: string; them: string }) {
  const labels = new Map(points.map((point) => [point.id, point.label]))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="#2a3037" vertical={false} />
        <XAxis dataKey="id" hide />
        <YAxis domain={[(low: number) => Math.floor(low / 100) * 100, (high: number) => Math.ceil(high / 100) * 100]} width={46} axisLine={false} tickLine={false} />
        <Tooltip {...TOOLTIP} labelFormatter={(id) => labels.get(String(id))} />
        <Line type="linear" dataKey="us" name={us} stroke="#c98f00" strokeWidth={2} dot={false} activeDot={{ r: 5 }} />
        <Line type="linear" dataKey="them" name={them} stroke="#4d8dff" strokeWidth={2} dot={false} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
