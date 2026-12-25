import { useCallback, useEffect, useMemo, useState } from 'react';
import { Archive, Mail, MailOpen, RefreshCw, Search, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { ContactMessage, MessageStatus } from '../../types/database';
import { formatDateTime } from '../../utils/sanitize';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';

export function ContactMessagesPanel({ onMessagesChange }: { onMessagesChange?: () => void }) {
  const { showToast } = useToast();

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MessageStatus>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) showToast(error.message, 'error');
    else setMessages((data as ContactMessage[]) ?? []);
    setLoading(false);
    onMessagesChange?.();
  }, [showToast, onMessagesChange]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, search, statusFilter]);

  const updateStatus = async (msg: ContactMessage, status: MessageStatus) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('contact_messages')
      .update({ status })
      .eq('id', msg.id);
    if (error) showToast(error.message, 'error');
    else {
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status } : m)));
      if (selected?.id === msg.id) setSelected({ ...msg, status });
      onMessagesChange?.();
    }
  };

  const handleDelete = async () => {
    if (!supabase || !deleteTarget) return;
    const { error } = await supabase.from('contact_messages').delete().eq('id', deleteTarget.id);
    if (error) showToast(error.message, 'error');
    else {
      showToast('Message deleted.', 'success');
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      await load();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45 dark:text-cloud/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | MessageStatus)}
          className="input-field w-auto"
        >
          <option value="all">All Status</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
          <option value="archived">Archived</option>
        </select>
        <button type="button" onClick={() => void load()} className="btn-secondary py-2.5">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          {loading ? (
            <div className="glass-card p-6 text-center text-sm text-ink/60 dark:text-cloud/60">
              Loading inbox...
            </div>
          ) : filtered.length === 0 ? (
            <div className="glass-card p-6 text-center text-sm text-ink/60 dark:text-cloud/60">
              No messages found.
            </div>
          ) : (
            filtered.map((msg) => {
              const active = selected?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    setSelected(msg);
                    if (msg.status === 'unread') void updateStatus(msg, 'read');
                  }}
                  className={`w-full text-left glass-card p-4 transition-all ${
                    active
                      ? 'border-cyan-brand ring-1 ring-cyan-brand/40'
                      : 'hover:border-royal/40 dark:hover:border-cyan-brand/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {msg.status === 'unread' && (
                        <span className="h-2 w-2 rounded-full bg-cyan-brand shrink-0" />
                      )}
                      <span className="text-sm font-bold text-navy dark:text-cloud truncate">
                        {msg.subject}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-ink/50 dark:text-cloud/50 shrink-0">
                      {msg.status}
                    </span>
                  </div>
                  <p className="text-xs text-ink/70 dark:text-cloud/70 mt-1 truncate">
                    {msg.name} · {msg.email}
                  </p>
                  <p className="text-[11px] text-ink/50 dark:text-cloud/50 mt-1">
                    {formatDateTime(msg.created_at)}
                  </p>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7 glass-card p-6 min-h-[280px]">
          {!selected ? (
            <div className="h-full flex flex-col items-center justify-center py-12 text-center text-ink/55 dark:text-cloud/55">
              <Mail className="h-10 w-10 mb-3 opacity-50" />
              <p className="text-sm">Select a message from the inbox to read its details.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-navy/10 pb-4 dark:border-white/10">
                <div>
                  <h3 className="text-lg font-bold text-navy dark:text-cloud">
                    {selected.subject}
                  </h3>
                  <p className="text-xs text-ink/65 dark:text-cloud/65 mt-1">
                    From <strong>{selected.name}</strong> (
                    <a
                      href={`mailto:${selected.email}`}
                      className="text-royal dark:text-cyan-brand hover:underline"
                    >
                      {selected.email}
                    </a>
                    )
                  </p>
                  <p className="text-[11px] text-ink/50 dark:text-cloud/50 mt-0.5">
                    {formatDateTime(selected.created_at)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      void updateStatus(selected, selected.status === 'read' ? 'unread' : 'read')
                    }
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    {selected.status === 'read' ? (
                      <>
                        <Mail className="h-3.5 w-3.5" /> Mark Unread
                      </>
                    ) : (
                      <>
                        <MailOpen className="h-3.5 w-3.5" /> Mark Read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateStatus(selected, 'archived')}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selected)}
                    className="btn-danger py-1.5 px-3 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>

              <div className="text-sm text-ink/85 dark:text-cloud/85 leading-relaxed whitespace-pre-wrap">
                {selected.message}
              </div>

              <div className="pt-4 border-t border-navy/10 dark:border-white/10">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  className="btn-primary text-xs py-2"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Reply via Email
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Contact Message?"
        message={`Permanently delete the message "${deleteTarget?.subject}" from ${deleteTarget?.name}?`}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
