import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderKanban,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  deletePortfolioAdmin,
  deleteServiceAdmin,
  fetchAllPortfolioAdmin,
  fetchAllServicesAdmin,
  savePortfolioAdmin,
  saveServiceAdmin,
} from '../../lib/firestoreContent';
import { getReadableErrorMessage } from '../../lib/firestoreErrors';
import type {
  PortfolioCategory,
  PortfolioProject,
  ServiceItem,
} from '../../types/content';

const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'Website',
  'App',
  'E-Commerce',
];

const SERVICE_ICONS = [
  { value: 'globe', label: 'Web / Globe' },
  { value: 'smartphone', label: 'Mobile Phone' },
  { value: 'palette', label: 'UI/UX Palette' },
  { value: 'shopping-bag', label: 'E-Commerce Bag' },
  { value: 'cpu', label: 'Custom Software / CPU' },
  { value: 'trending-up', label: 'Marketing / SEO Growth' },
];

const IMAGE_PRESETS = [
  { value: 'corporate-web', label: 'Corporate Web Photo' },
  { value: 'mobile-fintech', label: 'Mobile App Photo' },
  { value: 'ecommerce-retail', label: 'E-Commerce Store Photo' },
  { value: 'saas-erp', label: 'SaaS / ERP Dashboard Photo' },
  { value: 'ui-mobile-clinic', label: 'Interactive Mobile UI Showcase' },
  { value: 'ui-b2b-store', label: 'Interactive B2B Portal Showcase' },
];

export function AdminAgencyCatalogTab() {
  const [subTab, setSubTab] = useState<'services' | 'portfolio'>('services');
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(
    null
  );
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [srv, prj] = await Promise.all([
        fetchAllServicesAdmin(),
        fetchAllPortfolioAdmin(),
      ]);
      setServices(srv);
      setProjects(prj);
    } catch (err) {
      setError(
        getReadableErrorMessage(err, 'Could not load services and portfolio.')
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
        'Service title (2+ chars), summary (10+ chars), and description (10+ chars) are required.'
      );
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);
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
      setNotice('Service removed from Firestore.');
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
        'Title, summary, challenge, and solution must meet minimum character lengths.'
      );
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await savePortfolioAdmin(editingProject);
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        return exists
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved];
      });
      setEditingProject(null);
      setNotice(`Saved portfolio project "${saved.title}".`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to save project.'));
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
      setNotice('Portfolio project removed.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to delete project.'));
    }
  };

  return (
    <section className="qs-card rounded-2xl p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('services')}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'services'
                ? 'bg-[#0A1931] text-white'
                : 'border border-[#E5E9F0] bg-white text-[#555555] hover:text-[#0A1931]'
            }`}
          >
            <Layers className="h-4 w-4 text-[#00C2A8]" />
            <span>Services ({services.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('portfolio')}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'portfolio'
                ? 'bg-[#0A1931] text-white'
                : 'border border-[#E5E9F0] bg-white text-[#555555] hover:text-[#0A1931]'
            }`}
          >
            <FolderKanban className="h-4 w-4 text-[#00C2A8]" />
            <span>Portfolio ({projects.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {subTab === 'services' ? (
            <button
              type="button"
              onClick={() =>
                setEditingService({
                  id: '',
                  slug: '',
                  index: String(services.length + 1).padStart(2, '0'),
                  title: '',
                  shortSummary: '',
                  detailedDescription: '',
                  deliverables: [],
                  idealClients: [],
                  benefits: [],
                  iconName: 'globe',
                  accentColor: 'teal',
                  published: true,
                })
              }
              className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Service</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                setEditingProject({
                  id: '',
                  slug: '',
                  title: '',
                  category: 'Website',
                  badgeType: 'Verified Deployment',
                  summary: '',
                  problem: '',
                  solution: '',
                  technologies: ['React', 'TypeScript', 'Firebase'],
                  outcomeNote: 'Delivered on schedule with measurable client growth.',
                  clientName: '',
                  imagePreset: 'corporate-web',
                  featured: true,
                  published: true,
                })
              }
              className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Project</span>
            </button>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void loadAll()}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs font-medium text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#00C2A8] ${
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
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#00C2A8]/35 bg-[#00C2A8]/10 p-3.5 text-xs font-medium text-[#0A1931]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00C2A8]" />
          <span>{notice}</span>
        </div>
      )}

      {subTab === 'services' ? (
        <div className="space-y-5">
          {editingService && (
            <form
              onSubmit={handleSaveService}
              className="rounded-2xl border border-[#00C2A8]/40 bg-[#F4F6F8] p-6 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-[#0A1931]">
                {editingService.id
                  ? `Edit Service: ${editingService.title}`
                  : 'Create New Service'}
              </h3>

              <div className="grid gap-4 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  maxLength={10}
                  value={editingService.index}
                  onChange={(e) =>
                    setEditingService({ ...editingService, index: e.target.value })
                  }
                  placeholder="Order (01)"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={editingService.title}
                  onChange={(e) =>
                    setEditingService({ ...editingService, title: e.target.value })
                  }
                  placeholder="Service Title *"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931] sm:col-span-2"
                />
                <select
                  value={editingService.iconName || 'globe'}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      iconName: e.target.value,
                    })
                  }
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                >
                  {SERVICE_ICONS.map((ic) => (
                    <option key={ic.value} value={ic.value}>
                      Icon: {ic.label}
                    </option>
                  ))}
                </select>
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
                placeholder="Short Card Summary (min 10 chars) *"
                className="w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-xs text-[#0A1931]"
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
                className="w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-xs text-[#0A1931]"
              />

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
                className="w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-xs text-[#0A1931]"
              />

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0A1931] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingService.published}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      published: e.target.checked,
                    })
                  }
                  className="accent-[#00C2A8]"
                />
                <span>Published publicly on website</span>
              </label>

              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-semibold cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Service</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-4 text-xs font-medium text-[#555555] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {services.length === 0 ? (
            <div className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-8 text-center text-sm text-[#555555]">
              No services stored in Firestore yet. Click &ldquo;Sync All Agency
              Content&rdquo; on Overview or &ldquo;Add Service&rdquo;.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {services.map((s) => (
                <article
                  key={s.id}
                  className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-5"
                >
                  <p className="text-xs font-bold text-[#00C2A8]">
                    {s.index} · {s.published ? 'Published' : 'Hidden'}
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#0A1931]">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#555555] line-clamp-2">
                    {s.shortSummary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingService(s)}
                      className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-3 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteKey === `srv:${s.id}` ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleDeleteService(s.id)}
                          className="h-9 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-2.5 text-xs text-[#555555] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(`srv:${s.id}`)}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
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
          {editingProject && (
            <form
              onSubmit={handleSaveProject}
              className="rounded-2xl border border-[#00C2A8]/40 bg-[#F4F6F8] p-6 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-[#0A1931]">
                {editingProject.id
                  ? `Edit Project: ${editingProject.title}`
                  : 'Create Portfolio Case Study'}
              </h3>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={editingProject.title}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, title: e.target.value })
                  }
                  placeholder="Project Title *"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931] sm:col-span-2"
                />
                <select
                  value={editingProject.category}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      category: e.target.value as PortfolioCategory,
                    })
                  }
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                >
                  {PORTFOLIO_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={editingProject.imagePreset || 'corporate-web'}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      imagePreset: e.target.value,
                    })
                  }
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                >
                  {IMAGE_PRESETS.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  maxLength={120}
                  value={editingProject.clientName || ''}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      clientName: e.target.value,
                    })
                  }
                  placeholder="Client Business Name"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
                <input
                  type="text"
                  value={editingProject.technologies.join(', ')}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      technologies: e.target.value
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Technologies (comma separated)"
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
                />
              </div>

              <textarea
                rows={2}
                required
                maxLength={500}
                value={editingProject.summary}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, summary: e.target.value })
                }
                placeholder="Project Summary (min 10 chars) *"
                className="w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-xs text-[#0A1931]"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <textarea
                  rows={2}
                  required
                  maxLength={2000}
                  value={editingProject.problem}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, problem: e.target.value })
                  }
                  placeholder="Client Challenge (min 10 chars) *"
                  className="w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-xs text-[#0A1931]"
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
                  placeholder="Delivered Solution (min 10 chars) *"
                  className="w-full rounded-xl border border-[#E5E9F0] bg-white p-3 text-xs text-[#0A1931]"
                />
              </div>

              <input
                type="text"
                maxLength={500}
                value={editingProject.outcomeNote}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    outcomeNote: e.target.value,
                  })
                }
                placeholder="Measured Outcome / Impact Note"
                className="h-10 w-full rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
              />

              <div className="flex flex-wrap gap-6 text-xs font-medium text-[#0A1931]">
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
                    className="accent-[#00C2A8]"
                  />
                  <span>Published on Website</span>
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
                    className="accent-[#00C2A8]"
                  />
                  <span>Featured</span>
                </label>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="qs-btn-teal inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-semibold cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Project</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-4 text-xs font-medium text-[#555555] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {projects.length === 0 ? (
            <div className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-8 text-center text-sm text-[#555555]">
              No portfolio projects stored in Firestore yet. Click &ldquo;Sync
              All Agency Content&rdquo; on Overview or &ldquo;Add Project&rdquo;.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((p) => (
                <article
                  key={p.id}
                  className="rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-5"
                >
                  <p className="text-xs font-bold text-[#00C2A8]">
                    {p.category} · {p.published ? 'Published' : 'Draft'}
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#0A1931]">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#555555] line-clamp-2">
                    {p.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProject(p)}
                      className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-3 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteKey === `prj:${p.id}` ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProject(p.id)}
                          className="h-9 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="h-9 rounded-lg border border-[#E5E9F0] bg-white px-2.5 text-xs text-[#555555] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(`prj:${p.id}`)}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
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
