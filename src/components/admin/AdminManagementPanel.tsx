import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Trash2,
  Lock,
  Mail,
  Phone,
  Loader2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { MAIN_ADMIN_EMAIL, isMainAdmin } from '@/application/state/useAuthStore';

interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: string;
  created_at?: string;
}

export const AdminManagementPanel: React.FC = () => {
  const [admins, setAdmins] = useState<AdminUserRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const fetchAdmins = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, email, name, phone, role, created_at')
        .in('role', ['MAIN_ADMIN', 'SUPERADMIN', 'ADMIN'])
        .order('created_at', { ascending: true });

      if (error) throw error;
      setAdmins(data || []);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Failed to load admin accounts from Supabase.',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const email = newEmail.trim().toLowerCase();
    const name = newName.trim();
    const phone = newPhone.trim() || '+255 700 000 000';

    if (!email || !name) {
      setFeedback({ type: 'error', text: 'Please enter both Full Name and Email address.' });
      return;
    }

    if (email === MAIN_ADMIN_EMAIL) {
      setFeedback({ type: 'error', text: `${MAIN_ADMIN_EMAIL} is already the protected Main Admin.` });
      return;
    }

    setIsSubmitting(true);
    try {
      // Check if user already exists by email
      const { data: existing } = await supabase
        .from('users')
        .select('id, role')
        .eq('email', email)
        .maybeSingle();

      if (existing) {
        const { error: updateErr } = await supabase
          .from('users')
          .update({
            name,
            phone,
            role: 'ADMIN',
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (updateErr) throw updateErr;
      } else {
        const newId = `usr-admin-${Date.now()}`;
        const { error: insertErr } = await supabase.from('users').insert({
          id: newId,
          email,
          name,
          phone,
          role: 'ADMIN',
          account_type: 'wholesale',
          company: 'OMEGA Stationery Admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

        if (insertErr) throw insertErr;
      }

      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setFeedback({
        type: 'success',
        text: `${name} (${email}) has been granted Admin access. They can sign in with Google immediately.`,
      });
      await fetchAdmins();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Failed to create admin user.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveAdmin = async (admin: AdminUserRow) => {
    setFeedback(null);

    // Hard guard: Main Admin can NEVER be removed by any other admin
    if (isMainAdmin(admin.email, admin.role)) {
      setFeedback({
        type: 'error',
        text: 'Protected: Main Admin cannot be removed or demoted.',
      });
      return;
    }

    setRemovingId(admin.id);
    try {
      const { error } = await supabase
        .from('users')
        .update({
          role: 'CUSTOMER',
          updated_at: new Date().toISOString(),
        })
        .eq('id', admin.id);

      if (error) throw error;

      setFeedback({
        type: 'success',
        text: `Removed Admin access for ${admin.name} (${admin.email}).`,
      });
      await fetchAdmins();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Failed to remove admin access.',
      });
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-[#D63A3A]" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Create New Admin Form */}
      <div className="bg-[var(--surface-1)] rounded-2xl border border-[var(--border)] p-6 shadow-xs">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-heading font-bold text-[var(--text)] flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#D63A3A]" />
              <span>Create New Admin</span>
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Add an admin by their Google email. Other admins can manage inventory and orders, but cannot remove the Main Admin.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateAdmin} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] uppercase mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Asha Mwangi"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] focus:border-[#D63A3A] focus:outline-none text-xs text-[var(--text)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] uppercase mb-1">
              Google Email *
            </label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="admin@gmail.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] focus:border-[#D63A3A] focus:outline-none text-xs text-[var(--text)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] uppercase mb-1">
              Phone (Optional)
            </label>
            <input
              type="tel"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="+255 7..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] focus:border-[#D63A3A] focus:outline-none text-xs text-[var(--text)]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-[38px] px-5 rounded-xl bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Add Admin</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Active Admins List */}
      <div className="bg-[var(--surface-1)] rounded-2xl border border-[var(--border)] overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#D63A3A]" />
            <h3 className="text-sm font-bold text-[var(--text)]">
              Authorized Administrators ({admins.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={fetchAdmins}
            disabled={isLoading}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] hover:bg-red-50 hover:text-[#D63A3A] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)] flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#D63A3A]" />
            <span>Loading administrators from Supabase...</span>
          </div>
        ) : admins.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            No administrators found.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {admins.map((admin) => {
              const mainProtected = isMainAdmin(admin.email, admin.role);
              return (
                <div
                  key={admin.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-red-50/40 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-[var(--text)]">{admin.name}</span>
                      {mainProtected ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-900 text-white">
                          <Lock className="w-3 h-3 text-[#EF4444]" />
                          MAIN ADMIN (Protected)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-[#D63A3A] border border-red-200">
                          <ShieldCheck className="w-3 h-3" />
                          ADMIN
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)] font-mono">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-[#D63A3A]" />
                        {admin.email}
                      </span>
                      {admin.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-[#D63A3A]" />
                          {admin.phone}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    {mainProtected ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-600 text-[11px] font-bold border border-zinc-200 select-none">
                        <Lock className="w-3.5 h-3.5" />
                        Cannot Be Removed
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRemoveAdmin(admin)}
                        disabled={removingId === admin.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-red-50 text-[#D63A3A] border border-red-200 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {removingId === admin.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        <span>Remove Admin</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminManagementPanel;
