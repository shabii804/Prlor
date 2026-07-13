"use client";

import { useMemo } from "react";
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, BarChart, Bar,
} from "recharts";
import {
  DollarSign, Calendar, CheckCircle2, TrendingUp, BarChart3, PieChart as PieIcon,
} from "lucide-react";
import { useBookings } from "@/lib/bookings-store";

const PIE_COLORS = ["#22c55e", "#3b82f6", "#f43f5e", "#94a3b8"];

const STATUS_COLORS: Record<string, string> = {
  Completed: "#22c55e",
  Confirmed: "#3b82f6",
  Pending: "#f43f5e",
  Cancelled: "#94a3b8",
};

function fmtPrice(p: number): string {
  if (p >= 1000000) return `Rs ${(p / 1000000).toFixed(1)}M`;
  if (p >= 1000) return `Rs ${(p / 1000).toFixed(0)}K`;
  return `Rs ${p}`;
}

function fmtPriceFull(p: number): string {
  return `Rs ${p.toLocaleString()}`;
}

const tooltipStyle = {
  background: "#241521",
  border: "1px solid #ffffff20",
  borderRadius: 12,
  color: "#fff",
  fontSize: 12,
};

export function AnalyticsAdmin() {
  const bookings = useBookings((s) => s.bookings);

  const stats = useMemo(() => {
    const nonCancelled = bookings.filter((b) => b.status !== "Cancelled");
    const completed = bookings.filter((b) => b.status === "Completed");
    const totalRevenue = nonCancelled.reduce((sum, b) => sum + b.servicePrice, 0);
    const totalBookings = bookings.length;
    const completionRate = totalBookings > 0 ? Math.round((completed.length / totalBookings) * 100) : 0;
    const avgValue = nonCancelled.length > 0 ? Math.round(totalRevenue / nonCancelled.length) : 0;
    return { totalRevenue, totalBookings, completionRate, avgValue };
  }, [bookings]);

  // Last 7 days area chart
  const last7Days = useMemo(() => {
    const days: { day: string; revenue: number; bookings: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);
      const dayBookings = bookings.filter((b) => {
        const bd = new Date(b.date);
        return bd >= d && bd <= dayEnd && b.status !== "Cancelled";
      });
      days.push({
        day: d.toLocaleDateString("en-US", { weekday: "short" }),
        revenue: dayBookings.reduce((sum, b) => sum + b.servicePrice, 0),
        bookings: dayBookings.length,
      });
    }
    return days;
  }, [bookings]);

  // Status pie chart
  const statusData = useMemo(() => {
    const counts: Record<string, number> = {
      Pending: 0, Confirmed: 0, Completed: 0, Cancelled: 0,
    };
    bookings.forEach((b) => {
      counts[b.status] = (counts[b.status] || 0) + 1;
    });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));
  }, [bookings]);

  // Revenue by service bar chart
  const revenueByService = useMemo(() => {
    const map: Record<string, number> = {};
    bookings.forEach((b) => {
      if (b.status === "Cancelled") return;
      map[b.serviceName] = (map[b.serviceName] || 0) + b.servicePrice;
    });
    return Object.entries(map)
      .map(([name, revenue]) => ({
        name: name.length > 16 ? name.slice(0, 14) + "…" : name,
        fullName: name,
        revenue,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);
  }, [bookings]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-cream">Analytics</h2>
        <p className="text-xs text-cream/60">Performance insights from real booking data</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          label="Total Revenue"
          value={fmtPrice(stats.totalRevenue)}
          sub={fmtPriceFull(stats.totalRevenue)}
          icon={<DollarSign className="h-4 w-4" />}
          color="var(--gold)"
        />
        <KpiCard
          label="Total Bookings"
          value={stats.totalBookings.toString()}
          sub="All-time appointments"
          icon={<Calendar className="h-4 w-4" />}
          color="#3b82f6"
        />
        <KpiCard
          label="Completion Rate"
          value={`${stats.completionRate}%`}
          sub="Bookings completed"
          icon={<CheckCircle2 className="h-4 w-4" />}
          color="#22c55e"
        />
        <KpiCard
          label="Avg Value"
          value={fmtPrice(stats.avgValue)}
          sub={fmtPriceFull(stats.avgValue)}
          icon={<TrendingUp className="h-4 w-4" />}
          color="var(--rose-gold)"
        />
      </div>

      {/* Revenue area chart */}
      <div className="rounded-2xl border border-white/10 bg-[#241521] p-4 md:p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-cream">
              <TrendingUp className="h-4 w-4 text-[var(--gold)]" /> Revenue · Last 7 Days
            </h3>
            <p className="text-[11px] text-cream/50">Daily revenue from non-cancelled bookings</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={last7Days} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="rev7d" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c9a961" stopOpacity={0.7} />
                <stop offset="100%" stopColor="#c9a961" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis dataKey="day" stroke="#ffffff60" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis
              stroke="#ffffff60"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => (v >= 1000 ? `${v / 1000}K` : `${v}`)}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v: number) => [fmtPriceFull(v), "Revenue"]}
            />
            <Area type="monotone" dataKey="revenue" stroke="#c9a961" strokeWidth={2} fill="url(#rev7d)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Status pie chart */}
        <div className="rounded-2xl border border-white/10 bg-[#241521] p-4 md:p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-cream mb-1">
            <PieIcon className="h-4 w-4 text-[var(--gold)]" /> Status Distribution
          </h3>
          <p className="text-[11px] text-cream/50 mb-3">Breakdown of booking statuses</p>
          {statusData.length === 0 ? (
            <EmptyChart />
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#94a3b8"} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-1.5">
                {statusData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-2 text-xs">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: STATUS_COLORS[entry.name] || "#94a3b8" }}
                    />
                    <span className="text-cream/80">{entry.name}</span>
                    <span className="ml-auto font-semibold text-cream">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Revenue by service bar chart */}
        <div className="rounded-2xl border border-white/10 bg-[#241521] p-4 md:p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-cream mb-1">
            <BarChart3 className="h-4 w-4 text-[var(--gold)]" /> Revenue by Service
          </h3>
          <p className="text-[11px] text-cream/50 mb-3">Top services by total revenue</p>
          {revenueByService.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={revenueByService}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#ffffff60"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${v / 1000}K` : `${v}`)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#ffffff80"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  width={110}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v: number) => [fmtPriceFull(v), "Revenue"]}
                />
                <Bar dataKey="revenue" fill="#c9a961" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label, value, sub, icon, color,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#241521] p-4">
      <div className="flex items-center justify-between mb-3">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl"
          style={{ background: color + "20" }}
        >
          <span style={{ color }}>{icon}</span>
        </div>
      </div>
      <div className="font-display text-2xl font-bold text-cream">{value}</div>
      <div className="text-[11px] text-cream/60 mt-0.5">{label}</div>
      <div className="text-[10px] text-cream/40 mt-0.5 truncate">{sub}</div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-[180px] items-center justify-center text-sm text-cream/40">
      No data to display yet.
    </div>
  );
}
