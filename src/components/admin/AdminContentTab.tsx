import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderKanban,
  Layers,
  Loader2,
  Megaphone,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  deletePortfolioAdmin,
  deleteServiceAdmin,
  deleteUpdateAdmin,
  fetchAllPortfolioAdmin,
  fetchAllServicesAdmin,
  fetchAllUpdatesAdmin,
  savePortfolioAdmin,
  saveServiceAdmin,
  saveUpdateAdmin,
} from '../../lib/firestoreContent';
import { getReadableErrorMessage } from '../../lib/firestoreErrors';
import type {
  PortfolioCategory,
  PortfolioProject,
  ServiceItem,
  ServiceSlug,
  UpdateCategory,
  UpdatePost,
} from '../../types/content';

const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'Web Development',
  'AI Automation',
  'Education Systems',
  'Database Engineering',
];

const UPDATE_CATEGORIES: UpdateCategory[] = [
  'Company News',
  'New Courses',
  'Course Announcements',
  'Service Updates',
  'General Announcements',
];

export function AdminContentTab() {
  const [subTab, setSubTab] = useState<'services' | 'portfolio' | 'updates'>(
    'services'
  );
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [updates, setUpdates] = useState<UpdatePost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editingService, setEditingService] = useState<ServiceItem | null>(
    null
  );
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(
    null
  );
  const [editingUpdate, setEditingUpdate] = useState<UpdatePost | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [srvRows, prjRows, updRows] = await Promise.all([
        fetchAllServicesAdmin(),
        fetchAllPortfolioAdmin(),
        fetchAllUpdatesAdmin(),
      ]);
      setServices(srvRows);
      setProjects(prjRows);
      setUpdates(updRows);
    } catch (err) {
      setError(
        getReadableErrorMessage(
          err,
          'Unable to load services, portfolio, & updates.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    if (
      editingService.title.trim().length < 2 ||
      editingService.shortSummary.trim().length < 10 ||
      editingService.detailedDescription.trim().length < 10
    ) {
      setError(
        'Service title (2+ chars), summary (10+ chars), and detailed description (10+ chars) are required.'
      );
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const saved = await saveServiceAdmin(editingService);
      setServices((prev) => {
        const exists = prev.some((s) => s.id === saved.id);
        const next = exists
          ? prev.map((s) => (s.id === saved.id ? saved : s))
          : [...prev, saved];
        return next.sort((a, b) => a.index.localeCompare(b.index));
      });
      setEditingService(null);
      setNotice(`Saved service "${saved.title}".`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to save service.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    setError(null);
    try {
      await deleteServiceAdmin(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      setConfirmDeleteKey(null);
      setNotice('Service deleted.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete service.'));
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    if (
      editingProject.title.trim().length < 2 ||
      editingProject.summary.trim().length < 10 ||
      editingProject.problem.trim().length < 10 ||
      editingProject.solution.trim().length < 10
    ) {
      setError(
        'Project title, summary, challenge, and solution must meet minimum lengths.'
      );
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const saved = await savePortfolioAdmin(editingProject);
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        return exists
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved];
      });
      setEditingProject(null);
      setNotice(`Saved portfolio entry "${saved.title}".`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to save portfolio project.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setError(null);
    try {
      await deletePortfolioAdmin(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteKey(null);
      setNotice('Portfolio entry deleted.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete project.'));
    }
  };

  const handleSaveUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUpdate) return;
    if (
      editingUpdate.title.trim().length < 2 ||
      editingUpdate.summary.trim().length < 10 ||
      editingUpdate.publishDate.trim().length < 4
    ) {
      setError('Update title, summary, and publish date are required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const saved = await saveUpdateAdmin(editingUpdate);
      setUpdates((prev) => {
        const exists = prev.some((u) => u.id === saved.id);
        return exists
          ? prev.map((u) => (u.id === saved.id ? saved : u))
          : [...prev, saved];
      });
      setEditingUpdate(null);
      setNotice(`Saved announcement "${saved.title}".`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to save announcement.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUpdate = async (id: string) => {
    setError(null);
    try {
      await deleteUpdateAdmin(id);
      setUpdates((prev) => prev.filter((u) => u.id !== id));
      setConfirmDeleteKey(null);
      setNotice('Announcement deleted.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete announcement.'));
    }
  };

  return (
    <section className="g-card rounded-2xl p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('services')}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-4 py-1.5 text-xs transition-colors whitespace-nowrap ${
              subTab === 'services'
                ? 'bg-[#4285F4] text-white font-semibold'
                : 'border border-[#DADCE0] bg-white font-medium text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span className="tabular-nums">Services ({services.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('portfolio')}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-4 py-1.5 text-xs transition-colors whitespace-nowrap ${
              subTab === 'portfolio'
                ? 'bg-[#4285F4] text-white font-semibold'
                : 'border border-[#DADCE0] bg-white font-medium text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            <FolderKanban className="h-4 w-4" />
            <span className="tabular-nums">Portfolio ({projects.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('updates')}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-4 py-1.5 text-xs transition-colors whitespace-nowrap ${
              subTab === 'updates'
                ? 'bg-[#4285F4] text-white font-semibold'
                : 'border border-[#DADCE0] bg-white font-medium text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            <Megaphone className="h-4 w-4" />
            <span className="tabular-nums">Updates ({updates.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {subTab === 'services' ? (
            <button
              type="button"
              onClick={() =>
                setEditingService({
                  id: '',
                  slug: 'website-development',
                  index: String(services.length + 1).padStart(2, '0'),
                  title: '',
                  shortSummary: '',
                  detailedDescription: '',
                  deliverables: [],
                  idealClients: [],
                  benefits: [],
                  accentColor: 'electric',
                  published: true,
                })
              }
              className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Service</span>
            </button>
          ) : subTab === 'portfolio' ? (
            <button
              type="button"
              onClick={() =>
                setEditingProject({
                  id: '',
                  slug: '',
                  title: '',
                  category: 'Web Development',
                  badgeType: 'Verified Deployment',
                  summary: '',
                  problem: '',
                  solution: '',
                  technologies: ['React', 'TypeScript'],
                  outcomeNote:
                    'Published via QuettaSoft Admin Content Management.',
                  featured: true,
                  published: true,
                })
              }
              className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Project</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                setEditingUpdate({
                  id: '',
                  slug: '',
                  title: '',
                  summary: '',
                  body: [''],
                  category: 'Company News',
                  publishDate: new Date().toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  }),
                  pinned: false,
                  published: true,
                  isSample: false,
                })
              }
              className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Post Announcement</span>
            </button>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadAll()}
            className="g-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#4285F4] ${
                loading ? 'animate-spin' : ''
              }`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] p-4 text-sm text-[#D93025]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#CEEAD6] bg-[#E6F4EA] p-3.5 text-xs text-[#188038]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {subTab === 'services' ? (
        <div className="space-y-5">
          {editingService && (
            <form
              onSubmit={handleSaveService}
              className="rounded-xl border border-[#AECBFA] bg-[#F8FAFD] p-6 space-y-4"
            >
              <h3 className="text-base font-semibold text-[#174EA6]">
                {editingService.id
                  ? `Edit Service: ${editingService.title}`
                  : 'New Service'}
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  maxLength={10}
                  value={editingService.index}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      index: e.target.value,
                    })
                  }
                  placeholder="Order (e.g., 01)"
                  className="h-10 rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={editingService.title}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      title: e.target.value,
                    })
                  }
                  placeholder="Service Title *"
                  className="h-10 rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={120}
                  value={editingService.slug}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      slug: e.target.value as ServiceSlug,
                    })
                  }
                  placeholder="URL Slug (auto if blank)"
                  className="h-10 rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
              </div>
              <textarea
                rows={2}
                required
                maxLength={500}
                value={editingService.shortSummary}
                onChange={(e) =>
                  setEditingService({
                    ...editingService,
                    shortSummary: e.target.value,
                  })
                }
                placeholder="Short Summary (min 10 chars) *"
                className="w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
              />
              <textarea
                rows={3}
                required
                maxLength={3000}
                value={editingService.detailedDescription}
                onChange={(e) =>
                  setEditingService({
                    ...editingService,
                    detailedDescription: e.target.value,
                  })
                }
                placeholder="Detailed Description (min 10 chars) *"
                className="w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <textarea
                  rows={3}
                  value={editingService.deliverables.join('\n')}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      deliverables: e.target.value.split('\n'),
                    })
                  }
                  placeholder="Deliverables (one per line)"
                  className="w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={editingService.idealClients.join('\n')}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      idealClients: e.target.value.split('\n'),
                    })
                  }
                  placeholder="Ideal Clients (one per line)"
                  className="w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={editingService.benefits.join('\n')}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      benefits: e.target.value.split('\n'),
                    })
                  }
                  placeholder="Benefits (one per line)"
                  className="w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-[#202124] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingService.published}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      published: e.target.checked,
                    })
                  }
                  className="accent-[#4285F4]"
                />
                <span>Published publicly</span>
              </label>
              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Service</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="g-btn-secondary inline-flex min-h-[38px] items-center rounded-lg px-4 py-1.5 text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {services.length === 0 ? (
            <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-8 text-center text-sm text-[#5F6368]">
              No services stored in Firestore yet. Click &ldquo;Add Service&rdquo; or sync initial content from Overview.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {services.map((s) => (
                <article
                  key={s.id}
                  className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-5"
                >
                  <p className="text-xs font-semibold text-[#4285F4]">
                    {s.index} · {s.published ? 'Published' : 'Hidden'}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold text-[#202124]">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#5F6368] line-clamp-2">
                    {s.shortSummary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingService(s)}
                      className="g-btn-secondary inline-flex min-h-[34px] items-center rounded-lg px-3 py-1 text-xs font-medium"
                    >
                      Edit
                    </button>
                    {confirmDeleteKey === `srv:${s.id}` ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleDeleteService(s.id)}
                          className="inline-flex min-h-[34px] items-center rounded-lg bg-[#D93025] px-3 py-1 text-xs font-semibold text-white"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="g-btn-secondary inline-flex min-h-[34px] items-center rounded-lg px-2.5 py-1 text-xs font-medium"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(`srv:${s.id}`)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D93025]/30 bg-white px-3 py-1 text-xs font-medium text-[#D93025] hover:bg-[#FCE8E6]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : subTab === 'portfolio' ? (
        <div className="space-y-5">
          {editingProject && (
            <form
              onSubmit={handleSaveProject}
              className="rounded-xl border border-[#AECBFA] bg-[#F8FAFD] p-6 space-y-4"
            >
              <h3 className="text-base font-semibold text-[#174EA6]">
                {editingProject.id
                  ? 'Edit Portfolio Entry'
                  : 'New Portfolio Entry'}
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={editingProject.title}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      title: e.target.value,
                    })
                  }
                  placeholder="Project title *"
                  className="h-10 rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
                <select
                  value={editingProject.category}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      category: e.target.value as PortfolioCategory,
                    })
                  }
                  className="h-10 rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                >
                  {PORTFOLIO_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={editingProject.badgeType}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      badgeType: e.target.value as
                        | 'Concept Demo'
                        | 'Verified Deployment',
                    })
                  }
                  className="h-10 rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                >
                  <option value="Concept Demo">Concept Demo</option>
                  <option value="Verified Deployment">
                    Verified Deployment
                  </option>
                </select>
              </div>
              <textarea
                rows={2}
                required
                maxLength={500}
                value={editingProject.summary}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    summary: e.target.value,
                  })
                }
                placeholder="Summary (min 10 chars) *"
                className="w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <textarea
                  rows={2}
                  required
                  maxLength={2000}
                  value={editingProject.problem}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      problem: e.target.value,
                    })
                  }
                  placeholder="Operational Challenge (min 10 chars) *"
                  className="w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
                <textarea
                  rows={2}
                  required
                  maxLength={2000}
                  value={editingProject.solution}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      solution: e.target.value,
                    })
                  }
                  placeholder="Solution Architecture (min 10 chars) *"
                  className="w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={editingProject.technologies.join(', ')}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    technologies: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Technologies (comma separated)"
                className="h-10 w-full rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
              />
              <div className="flex flex-wrap gap-6 text-xs text-[#202124]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProject.published}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        published: e.target.checked,
                      })
                    }
                    className="accent-[#4285F4]"
                  />
                  <span>Published</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProject.featured}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        featured: e.target.checked,
                      })
                    }
                    className="accent-[#4285F4]"
                  />
                  <span>Featured</span>
                </label>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Project</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="g-btn-secondary inline-flex min-h-[38px] items-center rounded-lg px-4 py-1.5 text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {projects.length === 0 ? (
            <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-8 text-center text-sm text-[#5F6368]">
              No portfolio entries stored in Firestore yet. Click &ldquo;Add Project&rdquo; or sync initial content from Overview.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((p) => (
                <article
                  key={p.id}
                  className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-5"
                >
                  <p className="text-xs font-semibold text-[#4285F4]">
                    {p.badgeType} · {p.category} ·{' '}
                    {p.published ? 'Published' : 'Draft'}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold text-[#202124]">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#5F6368] line-clamp-2">
                    {p.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProject(p)}
                      className="g-btn-secondary inline-flex min-h-[34px] items-center rounded-lg px-3 py-1 text-xs font-medium"
                    >
                      Edit
                    </button>
                    {confirmDeleteKey === `prj:${p.id}` ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProject(p.id)}
                          className="inline-flex min-h-[34px] items-center rounded-lg bg-[#D93025] px-3 py-1 text-xs font-semibold text-white"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="g-btn-secondary inline-flex min-h-[34px] items-center rounded-lg px-2.5 py-1 text-xs font-medium"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(`prj:${p.id}`)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D93025]/30 bg-white px-3 py-1 text-xs font-medium text-[#D93025] hover:bg-[#FCE8E6]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {editingUpdate && (
            <form
              onSubmit={handleSaveUpdate}
              className="rounded-xl border border-[#AECBFA] bg-[#F8FAFD] p-6 space-y-4"
            >
              <h3 className="text-base font-semibold text-[#174EA6]">
                {editingUpdate.id ? 'Edit Announcement' : 'New Announcement'}
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={editingUpdate.title}
                  onChange={(e) =>
                    setEditingUpdate({
                      ...editingUpdate,
                      title: e.target.value,
                    })
                  }
                  placeholder="Headline *"
                  className="h-10 rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
                <select
                  value={editingUpdate.category}
                  onChange={(e) =>
                    setEditingUpdate({
                      ...editingUpdate,
                      category: e.target.value as UpdateCategory,
                    })
                  }
                  className="h-10 rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                >
                  {UPDATE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  maxLength={64}
                  value={editingUpdate.publishDate}
                  onChange={(e) =>
                    setEditingUpdate({
                      ...editingUpdate,
                      publishDate: e.target.value,
                    })
                  }
                  placeholder="Publish date *"
                  className="h-10 rounded-lg border border-[#DADCE0] bg-white px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
                />
              </div>
              <textarea
                rows={2}
                required
                maxLength={500}
                value={editingUpdate.summary}
                onChange={(e) =>
                  setEditingUpdate({
                    ...editingUpdate,
                    summary: e.target.value,
                  })
                }
                placeholder="Short summary (min 10 chars) *"
                className="w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
              />
              <textarea
                rows={4}
                value={editingUpdate.body.join('\n\n')}
                onChange={(e) =>
                  setEditingUpdate({
                    ...editingUpdate,
                    body: e.target.value.split('\n\n'),
                  })
                }
                placeholder="Full announcement paragraphs (separate paragraphs with blank line)"
                className="w-full rounded-lg border border-[#DADCE0] bg-white p-2.5 text-xs text-[#202124] focus:border-[#4285F4] focus:outline-none"
              />
              <div className="flex flex-wrap gap-6 text-xs text-[#202124]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingUpdate.published}
                    onChange={(e) =>
                      setEditingUpdate({
                        ...editingUpdate,
                        published: e.target.checked,
                      })
                    }
                    className="accent-[#4285F4]"
                  />
                  <span>Published</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingUpdate.pinned}
                    onChange={(e) =>
                      setEditingUpdate({
                        ...editingUpdate,
                        pinned: e.target.checked,
                      })
                    }
                    className="accent-[#4285F4]"
                  />
                  <span>Pinned</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingUpdate.isSample}
                    onChange={(e) =>
                      setEditingUpdate({
                        ...editingUpdate,
                        isSample: e.target.checked,
                      })
                    }
                    className="accent-[#4285F4]"
                  />
                  <span>Mark as Sample Notice</span>
                </label>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Announcement</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingUpdate(null)}
                  className="g-btn-secondary inline-flex min-h-[38px] items-center rounded-lg px-4 py-1.5 text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {updates.length === 0 ? (
            <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-8 text-center text-sm text-[#5F6368]">
              No announcements stored in Firestore yet. Click &ldquo;Post Announcement&rdquo; or sync initial content from Overview.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {updates.map((u) => (
                <article
                  key={u.id}
                  className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-5"
                >
                  <p className="text-xs font-semibold text-[#4285F4]">
                    {u.category} ·{' '}
                    <span className="tabular-nums font-normal text-[#5F6368]">
                      {u.publishDate}
                    </span>{' '}
                    · {u.published ? 'Published' : 'Draft'}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold text-[#202124]">
                    {u.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#5F6368] line-clamp-2">
                    {u.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingUpdate(u)}
                      className="g-btn-secondary inline-flex min-h-[34px] items-center rounded-lg px-3 py-1 text-xs font-medium"
                    >
                      Edit
                    </button>
                    {confirmDeleteKey === `upd:${u.id}` ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleDeleteUpdate(u.id)}
                          className="inline-flex min-h-[34px] items-center rounded-lg bg-[#D93025] px-3 py-1 text-xs font-semibold text-white"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="g-btn-secondary inline-flex min-h-[34px] items-center rounded-lg px-2.5 py-1 text-xs font-medium"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(`upd:${u.id}`)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D93025]/30 bg-white px-3 py-1 text-xs font-medium text-[#D93025] hover:bg-[#FCE8E6]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
