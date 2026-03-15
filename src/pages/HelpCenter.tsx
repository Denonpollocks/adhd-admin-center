import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { HelpArticle, SupportTicket, SupportTicketStatus } from '../types/database';

export function HelpCenter() {
  const [activeTab, setActiveTab] = useState<'articles' | 'tickets'>('articles');
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Help Center</h1>
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('articles')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
            activeTab === 'articles'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Articles
        </button>
        <button
          onClick={() => setActiveTab('tickets')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
            activeTab === 'tickets'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Support tickets
        </button>
      </div>
      {activeTab === 'articles' && <HelpArticles />}
      {activeTab === 'tickets' && <SupportTickets />}
    </div>
  );
}

function HelpArticles() {
  const [articles, setArticles] = useState<HelpArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<HelpArticle | null>(null);
  const [form, setForm] = useState({ title: '', slug: '', content: '', category: '', published: false });

  const load = async () => {
    const { data, error: e } = await supabase
      .from('help_articles')
      .select('*')
      .order('created_at', { ascending: false });
    if (e) {
      setError(e.message);
      setLoading(false);
      return;
    }
    setArticles((data as HelpArticle[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const saveArticle = async () => {
    if (editing?.id) {
      const { error: e } = await supabase
        .from('help_articles')
        .update({
          title: form.title,
          slug: form.slug,
          content: form.content,
          category: form.category || null,
          published: form.published,
        })
        .eq('id', editing.id);
      if (e) {
        setError(e.message);
        return;
      }
    } else {
      const { error: e } = await supabase.from('help_articles').insert({
        title: form.title,
        slug: form.slug,
        content: form.content,
        category: form.category || null,
        published: form.published,
      });
      if (e) {
        setError(e.message);
        return;
      }
    }
    setEditing(null);
    setForm({ title: '', slug: '', content: '', category: '', published: false });
    load();
  };

  const deleteArticle = async (id: string) => {
    if (!confirm('Delete this article?')) return;
    const { error: e } = await supabase.from('help_articles').delete().eq('id', id);
    if (e) setError(e.message);
    else load();
  };

  if (loading) return <div className="text-gray-500">Loading articles...</div>;
  if (error) return <div className="text-red-600">Error: {error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-900">FAQs / Support articles</h2>
        <button
          onClick={() => {
            setForm({ title: '', slug: '', content: '', category: '', published: false });
            setEditing({ id: '', title: '', slug: '', content: '', category: null, published: false, created_at: '', updated_at: '' });
          }}
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          New article
        </button>
      </div>

      {editing !== null ? (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="font-medium text-gray-900 mb-3">{editing?.id ? 'Edit article' : 'New article'}</h3>
          <div className="space-y-3">
            <input
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Slug (e.g. getting-started)"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Category (optional)"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
            <textarea
              placeholder="Content"
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              rows={4}
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
              />
              Published
            </label>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={saveArticle}
              className="rounded-md bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700"
            >
              Save
            </button>
            <button
              onClick={() => {
                setEditing(null);
                setForm({ title: '', slug: '', content: '', category: '', published: false });
              }}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <div className="rounded-lg border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Slug</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Published</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {articles.map((a) => (
              <tr key={a.id} className="bg-white">
                <td className="px-4 py-2 text-sm text-gray-900">{a.title}</td>
                <td className="px-4 py-2 text-sm text-gray-600 font-mono">{a.slug}</td>
                <td className="px-4 py-2 text-sm text-gray-600">{a.category ?? '—'}</td>
                <td className="px-4 py-2 text-sm">{a.published ? 'Yes' : 'No'}</td>
                <td className="px-4 py-2 text-sm flex gap-2">
                  <button
                    onClick={() => {
                      setEditing(a);
                      setForm({
                        title: a.title,
                        slug: a.slug,
                        content: a.content,
                        category: a.category ?? '',
                        published: a.published,
                      });
                    }}
                    className="text-indigo-600 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteArticle(a.id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SupportTickets() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<SupportTicketStatus | ''>('');

  const load = async () => {
    const { data, error: e } = await supabase
      .from('support_tickets')
      .select('*')
      .order('created_at', { ascending: false });
    if (e) {
      setError(e.message);
      setLoading(false);
      return;
    }
    setTickets((data as SupportTicket[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: SupportTicketStatus) => {
    const { error: e } = await supabase
      .from('support_tickets')
      .update({ status })
      .eq('id', id);
    if (e) setError(e.message);
    else setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const filtered = statusFilter
    ? tickets.filter((t) => t.status === statusFilter)
    : tickets;

  if (loading) return <div className="text-gray-500">Loading tickets...</div>;
  if (error) return <div className="text-red-600">Error: {error}</div>;

  return (
    <div className="space-y-4">
      <div className="flex gap-4 items-center">
        <h2 className="text-lg font-semibold text-gray-900">Support tickets</h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter((e.target.value || '') as SupportTicketStatus | '')}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="closed">Closed</option>
        </select>
      </div>
      <div className="rounded-lg border border-gray-200 divide-y divide-gray-200">
        {filtered.map((t) => (
          <div key={t.id} className="p-4 bg-white">
            <div className="flex justify-between items-start gap-4">
              <div>
                <p className="font-medium text-gray-900">{t.subject}</p>
                <p className="text-sm text-gray-500">{t.email} · {new Date(t.created_at).toLocaleString()}</p>
                <p className="text-sm text-gray-700 mt-2">{t.message}</p>
              </div>
              <select
                value={t.status}
                onChange={(e) => updateStatus(t.id, e.target.value as SupportTicketStatus)}
                className="rounded border border-gray-300 text-sm px-2 py-1"
              >
                <option value="open">Open</option>
                <option value="in_progress">In progress</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-gray-500">No tickets.</p>}
    </div>
  );
}
