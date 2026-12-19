import React, { useState, useEffect, useCallback } from 'react';
import {
  Package,
  ShoppingBag,
  AlertTriangle,
  MessageSquare,
  TrendingUp,
  Plus,
  ShieldCheck,
  Globe,
  RefreshCw,
  CheckCircle2,
  Clock,
  Truck,
  Phone,
  MapPin,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Product } from '@/types/store';

interface EnquiryRecord {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_location: string;
  delivery_needed: boolean;
  notes?: string;
  items: any[];
  total_tzs: number;
  status: string;
  created_at: string;
}

interface AdminOverviewPanelProps {
  products: Product[];
  ordersCount: number;
  totalRevenueTzs: number;
  onNavigateTab: (tab: 'overview' | 'inventory' | 'orders' | 'cms_handles' | 'admins' | 'architecture') => void;
  onOpenNewProduct: () => void;
}

export const AdminOverviewPanel: React.FC<AdminOverviewPanelProps> = ({
  products,
  ordersCount,
  totalRevenueTzs,
  onNavigateTab,
  onOpenNewProduct,
}) => {
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [isLoadingEnquiries, setIsLoadingEnquiries] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchEnquiries = useCallback(async () => {
    setIsLoadingEnquiries(true);
    try {
      const { data, error } = await supabase
        .from('enquiries')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(12);
      if (!error && data) {
        setEnquiries(data);
      }
    } catch {
      // ignore offline
    } finally {
      setIsLoadingEnquiries(false);
    }
  }, []);

  useEffect(() => {
    fetchEnquiries();

    const channel = supabase
      .channel('admin-enquiries-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'enquiries' },
        () => {
          fetchEnquiries();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchEnquiries]);

  const handleEnquiryStatus = async (id: string, nextStatus: string) => {
    setUpdatingId(id);
    try {
      const { error } = await supabase
        .from('enquiries')
        .update({ status: nextStatus })
        .eq('id', id);
      if (!error) {
        setEnquiries((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const lowStockProducts = products.filter(
    (p) =>
      p.stockStatus === 'Low Stock' ||
      p.stockStatus === 'Out of Stock' ||
      (typeof p.stockQuantity === 'number' && p.stockQuantity <= 20)
  );

  const featuredCount = products.filter((p) => p.featured).length;
  const pendingEnquiriesCount = enquiries.filter((e) => e.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* 1. Executive KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('inventory')}
          className="text-left p-5 rounded-2xl bg-white border border-zinc-200/90 hover:border-red-300 hover:bg-red-50/30 transition-all shadow-xs group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500">
              Active Catalog SKUs
            </span>
            <span className="w-9 h-9 rounded-xl bg-red-50 text-[#D63A3A] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-zinc-900 font-mono">{products.length}</div>
          <div className="mt-1 text-xs text-zinc-500 flex items-center justify-between">
            <span>{featuredCount} Featured items</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#D63A3A] opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('orders')}
          className="text-left p-5 rounded-2xl bg-white border border-zinc-200/90 hover:border-red-300 hover:bg-red-50/30 transition-all shadow-xs group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500">
              Orders &amp; Revenue
            </span>
            <span className="w-9 h-9 rounded-xl bg-red-50 text-[#D63A3A] flex items-center justify-center group-hover:scale-105 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-zinc-900 font-mono">
            TZS {totalRevenueTzs.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-zinc-500 flex items-center justify-between">
            <span>{ordersCount} Total orders tracked</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#D63A3A] opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('inventory')}
          className="text-left p-5 rounded-2xl bg-white border border-zinc-200/90 hover:border-amber-300 hover:bg-amber-50/30 transition-all shadow-xs group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500">
              Stock Alerts
            </span>
            <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-zinc-900 font-mono">
            {lowStockProducts.length}
          </div>
          <div className="mt-1 text-xs text-zinc-500">
            {lowStockProducts.length === 0 ? 'All SKUs healthy' : 'Items low or out of stock'}
          </div>
        </button>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500">
              Live Enquiries
            </span>
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-zinc-900 font-mono">{enquiries.length}</div>
          <div className="mt-1 text-xs text-zinc-500">
            {pendingEnquiriesCount} Pending follow-up
          </div>
        </div>
      </div>

      {/* 2. Quick Admin Actions Bar */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-red-50/80 via-white to-red-50/60 border border-red-100 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-bold text-zinc-800">
          Quick Actions — OMEGA HQ Command Center
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenNewProduct}
            className="px-4 py-2 rounded-xl bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Product</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="px-4 py-2 rounded-xl bg-white hover:bg-red-50 text-zinc-800 hover:text-[#D63A3A] border border-zinc-200 hover:border-red-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#D63A3A]" />
            <span>Manage Orders</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('admins')}
            className="px-4 py-2 rounded-xl bg-white hover:bg-red-50 text-zinc-800 hover:text-[#D63A3A] border border-zinc-200 hover:border-red-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#D63A3A]" />
            <span>Manage Admins</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('cms_handles')}
            className="px-4 py-2 rounded-xl bg-white hover:bg-red-50 text-zinc-800 hover:text-[#D63A3A] border border-zinc-200 hover:border-red-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#D63A3A]" />
            <span>Edit Website CMS</span>
          </button>
        </div>
      </div>

      {/* 3. Two-Column Grid: Live Customer Enquiries + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Supabase Customer Enquiries (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200/90 overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-zinc-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#D63A3A]" />
              <h3 className="text-sm font-bold text-zinc-900">
                Recent Customer Enquiries (Supabase Live)
              </h3>
            </div>
            <button
              type="button"
              onClick={fetchEnquiries}
              disabled={isLoadingEnquiries}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-200 hover:bg-red-50 hover:text-[#D63A3A] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingEnquiries ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {isLoadingEnquiries ? (
            <div className="p-8 text-center text-xs text-zinc-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#D63A3A]" />
              <span>Loading enquiries from Supabase...</span>
            </div>
          ) : enquiries.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No customer enquiries logged yet. WhatsApp &amp; quote requests will appear here automatically.
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 max-h-[420px] overflow-y-auto">
              {enquiries.map((enq) => (
                <div key={enq.id} className="p-4 hover:bg-red-50/30 transition-colors space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-sm text-zinc-900">{enq.customer_name}</span>
                      <span className="ml-2 text-xs font-mono font-bold text-[#D63A3A]">
                        TZS {(enq.total_tzs || 0).toLocaleString()}
                      </span>
                    </div>
                    <select
                      value={enq.status}
                      disabled={updatingId === enq.id}
                      onChange={(e) => handleEnquiryStatus(enq.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-zinc-200 bg-white text-zinc-800 focus:border-[#D63A3A] focus:outline-none cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 font-mono">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3 h-3 text-[#D63A3A]" />
                      {enq.customer_phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#D63A3A]" />
                      {enq.customer_location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(enq.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {enq.notes && (
                    <p className="text-xs text-zinc-600 bg-zinc-50 px-3 py-1.5 rounded-lg border border-zinc-100">
                      {enq.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Inventory & Stock Alerts (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-zinc-200/90 overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-zinc-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-zinc-900">
                Inventory Health &amp; Stock Alerts
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('inventory')}
              className="text-xs font-bold text-[#D63A3A] hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-xs font-bold text-zinc-800">All {products.length} SKUs are well stocked</p>
              <p className="text-[11px] text-zinc-500">No low-stock or out-of-stock warnings.</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 max-h-[420px] overflow-y-auto">
              {lowStockProducts.slice(0, 8).map((prod) => (
                <div
                  key={prod.id}
                  className="p-3.5 flex items-center justify-between gap-3 hover:bg-red-50/30 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 truncate">{prod.name}</p>
                    <p className="text-[11px] text-zinc-500 font-mono">
                      SKU: {prod.sku} · Qty: {prod.stockQuantity ?? 0}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      prod.stockStatus === 'Out of Stock'
                        ? 'bg-red-100 text-[#D63A3A]'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {prod.stockStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOverviewPanel;
