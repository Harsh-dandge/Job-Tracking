interface KpiCardProps {
  label: string
  count: number
  percent: number
}

export function KpiCard({ label, count, percent }: KpiCardProps) {
  return (
    <div className="rounded-[12px] border border-zinc-200 bg-white p-5">
      <p className="text-sm text-zinc-500">{label}</p>
      <p className="mt-2 text-3xl font-medium text-zinc-900">{count}</p>
      <p className="mt-1 text-sm text-zinc-500">{percent}% of total</p>
    </div>
  )
}
