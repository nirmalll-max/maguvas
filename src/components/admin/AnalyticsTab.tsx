import React, { useMemo } from 'react';
import {
  BarChart3,
  CheckCircle2,
  IndianRupee,
  MessageCircle,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/formatters';

export const AnalyticsTab: React.FC = () => {
  const { orders, cart, products, categories } = useStore();

  const metrics = useMemo(() => {
    const validOrders = orders.filter(
      (o) => o.status !== 'Order Denied / Unavailable' && o.totalAmount > 0
    );
    const grossRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    const totalOrders = orders.length;
    const avgOrderValue = validOrders.length > 0 ? Math.round(grossRevenue / validOrders.length) : 0;
    const activeCartValue = cart.reduce((s, item) => s + item.price * item.quantity, 0);

    const confirmedOrPaid = orders.filter(
      (o) =>
        o.whatsappConfirmed ||
        o.status === 'Order Confirmed' ||
        o.status === 'Video Call Confirmed' ||
        o.status === 'Outfit Readied / Stitching Complete' ||
        o.status === 'Dispatched / Out for Delivery'
    ).length;
    const whatsappConvRate =
      totalOrders > 0 ? Math.round((confirmedOrPaid / totalOrders) * 100) : 0;

    // Revenue by Category
    const categoryTotals: Record<string, number> = {};
    categories.forEach((c) => {
      categoryTotals[c.name] = 0;
    });
    validOrders.forEach((order) => {
      order.items.forEach((item) => {
        const matchedProd = products.find((p) => p.id === item.productId);
        const catName = item.category || matchedProd?.category || 'Bespoke Orders';
        categoryTotals[catName] = (categoryTotals[catName] || 0) + item.price * item.quantity;
      });
    });

    const categorySeries = Object.entries(categoryTotals)
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue);

    const maxCategoryRev = Math.max(1, ...categorySeries.map((c) => c.revenue));

    // Payment Method Split
    let prepaidCount = 0;
    let codCount = 0;
    let whatsappEnqCount = 0;
    orders.forEach((o) => {
      if (o.paymentStatus.includes('Paid via Razorpay')) prepaidCount += 1;
      else if (o.paymentStatus.includes('COD')) codCount += 1;
      else whatsappEnqCount += 1;
    });

    const totalSplit = Math.max(1, prepaidCount + codCount + whatsappEnqCount);

    return {
      grossRevenue,
      totalOrders,
      avgOrderValue,
      activeCartValue,
      whatsappConvRate,
      categorySeries,
      maxCategoryRev,
      prepaidPct: Math.round((prepaidCount / totalSplit) * 100),
      codPct: Math.round((codCount / totalSplit) * 100),
      waPct: Math.round((whatsappEnqCount / totalSplit) * 100),
      prepaidCount,
      codCount,
      whatsappEnqCount,
    };
  }, [orders, cart, products, categories]);

  const conicGradient = `conic-gradient(
    #1C1917 0% ${metrics.prepaidPct}%,
    #9A6B42 ${metrics.prepaidPct}% ${metrics.prepaidPct + metrics.codPct}%,
    #D6CBC0 ${metrics.prepaidPct + metrics.codPct}% 100%
  )`;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] space-y-1.5">
          <div className="flex items-center justify-between text-[#9A6B42]">
            <span className="text-[10px] uppercase tracking-[0.16em] font-semibold">
              Gross Revenue
            </span>
            <IndianRupee className="w-4 h-4" />
          </div>
          <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            {formatINR(metrics.grossRevenue)}
          </p>
          <p className="text-[11px] text-[#1C1917]/60">Excludes cancelled/denied</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] space-y-1.5">
          <div className="flex items-center justify-between text-[#9A6B42]">
            <span className="text-[10px] uppercase tracking-[0.16em] font-semibold">
              Total Orders
            </span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            {metrics.totalOrders}
          </p>
          <p className="text-[11px] text-[#1C1917]/60">Orders &amp; video bookings</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] space-y-1.5">
          <div className="flex items-center justify-between text-[#9A6B42]">
            <span className="text-[10px] uppercase tracking-[0.16em] font-semibold">
              Avg Order Value
            </span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            {formatINR(metrics.avgOrderValue)}
          </p>
          <p className="text-[11px] text-[#1C1917]/60">Per fulfilled order</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] space-y-1.5">
          <div className="flex items-center justify-between text-[#9A6B42]">
            <span className="text-[10px] uppercase tracking-[0.16em] font-semibold">
              Active Cart Value
            </span>
            <ShoppingBag className="w-4 h-4" />
          </div>
          <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            {formatINR(metrics.activeCartValue)}
          </p>
          <p className="text-[11px] text-[#1C1917]/60">
            {cart.reduce((s, i) => s + i.quantity, 0)} item(s) in bags
          </p>
        </div>

        <div className="col-span-2 lg:col-span-1 p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] space-y-1.5">
          <div className="flex items-center justify-between text-[#9A6B42]">
            <span className="text-[10px] uppercase tracking-[0.16em] font-semibold">
              WhatsApp Conv.
            </span>
            <MessageCircle className="w-4 h-4" />
          </div>
          <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            {metrics.whatsappConvRate}%
          </p>
          <p className="text-[11px] text-[#1C1917]/60">Confirmed / paid ratio</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Revenue Bar Chart */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#9A6B42] font-semibold flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Category Performance</span>
              </p>
              <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
                Revenue by Collection
              </h3>
            </div>
          </div>

          <div className="space-y-3.5">
            {metrics.categorySeries.map((cat) => {
              const pct = Math.round((cat.revenue / metrics.maxCategoryRev) * 100);
              return (
                <div key={cat.name} className="space-y-1.5 group">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1C1917]">{cat.name}</span>
                    <span className="font-semibold text-[#9A6B42]">
                      {formatINR(cat.revenue)}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1C1917] to-[#9A6B42] transition-all duration-500 group-hover:opacity-90"
                      style={{ width: `${Math.max(cat.revenue > 0 ? 6 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Split Donut Chart */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-5 flex flex-col justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
              Checkout Mix
            </p>
            <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
              UPI / Razorpay vs COD Split
            </h3>
          </div>

          <div className="flex items-center justify-center py-2">
            <div
              className="relative w-40 h-40 rounded-full flex items-center justify-center shadow-inner"
              style={{ background: conicGradient }}
            >
              <div className="w-24 h-24 rounded-full bg-[#F3EFEA] flex flex-col items-center justify-center border border-[#E7E0D8]">
                <span className="text-xl font-semibold text-[#1C1917]">
                  {metrics.totalOrders}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#1C1917]/60">
                  Orders
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#1C1917]" />
                <span>Prepaid (UPI / Razorpay)</span>
              </span>
              <span className="font-semibold">
                {metrics.prepaidCount} ({metrics.prepaidPct}%)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#9A6B42]" />
                <span>COD / Partial COD</span>
              </span>
              <span className="font-semibold">
                {metrics.codCount} ({metrics.codPct}%)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#D6CBC0]" />
                <span>WhatsApp / Video Bookings</span>
              </span>
              <span className="font-semibold">
                {metrics.whatsappEnqCount} ({metrics.waPct}%)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
