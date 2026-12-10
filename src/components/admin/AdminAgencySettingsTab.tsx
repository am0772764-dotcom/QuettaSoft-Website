import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { BRAND_INFO } from '../../data/siteContent';
import {
  fetchAllAdmins,
  fetchAllUsersAdmin,
  fetchPublicSiteSettings,
  grantAdminAccess,
  revokeAdminAccess,
  saveSiteSettingsAdmin,
  updateUserStatusAdmin,
} from '../../lib/firestoreContent';
import { getReadableErrorMessage } from '../../lib/firestoreErrors';
import { useAuth } from '../../context/AuthContext';
import type { AccountStatus, AdminRecord, UserProfile } from '../../types/content';

export function AdminAgencySettingsTab() {
  const { firebaseUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);
  const [confirmRevokeUid, setConfirmRevokeUid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');

  const [tagline, setTagline] = useState<string>(BRAND_INFO.tagline);
  const [location, setLocation] = useState<string>(BRAND_INFO.location);
  const [phoneDisplay, setPhoneDisplay] = useState<string>(BRAND_INFO.phoneDisplay);
  const [whatsappHref, setWhatsappHref] = useState<string>(BRAND_INFO.whatsappHref);
  const [email, setEmail] = useState<string>(BRAND_INFO.email);
  const [officeTimings, setOfficeTimings] = useState<string>(BRAND_INFO.officeTimings);
  const [heroBadge, setHeroBadge] = useState<string>(BRAND_INFO.heroBadge);
  const [heroHeadline, setHeroHeadline] = useState<string>(BRAND_INFO.heroHeadline);
  const [heroSubtext, setHeroSubtext] = useState<string>(BRAND_INFO.heroSubtext);
  const [statsProjects, setStatsProjects] = useState<string>(BRAND_INFO.statsProjects);
  const [statsClients, setStatsClients] = useState<string>(BRAND_INFO.statsClients);
  const [statsYears, setStatsYears] = useState<string>(BRAND_INFO.statsYears);
  const [statsSupport, setStatsSupport] = useState<string>(BRAND_INFO.statsSupport);
  const [facebookUrl, setFacebookUrl] = useState<string>(BRAND_INFO.facebookUrl);
  const [instagramUrl, setInstagramUrl] = useState<string>(BRAND_INFO.instagramUrl);
  const [linkedinUrl, setLinkedinUrl] = useState<string>(BRAND_INFO.linkedinUrl);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [userRows, adminRows, settingsRow] = await Promise.all([
        fetchAllUsersAdmin(),
        fetchAllAdmins(),
        fetchPublicSiteSettings(),
      ]);
      setUsers(userRows);
      setAdmins(adminRows);
      if (settingsRow) {
        setTagline(settingsRow.tagline || BRAND_INFO.tagline);
        setLocation(settingsRow.location || BRAND_INFO.location);
        setPhoneDisplay(settingsRow.phoneDisplay || BRAND_INFO.phoneDisplay);
        setWhatsappHref(settingsRow.whatsappHref || BRAND_INFO.whatsappHref);
        setEmail(settingsRow.email || BRAND_INFO.email);
        setOfficeTimings(settingsRow.officeTimings || BRAND_INFO.officeTimings);
        setHeroBadge(settingsRow.heroBadge || BRAND_INFO.heroBadge);
        setHeroHeadline(settingsRow.heroHeadline || BRAND_INFO.heroHeadline);
        setHeroSubtext(settingsRow.heroSubtext || BRAND_INFO.heroSubtext);
        setStatsProjects(settingsRow.statsProjects || BRAND_INFO.statsProjects);
        setStatsClients(settingsRow.statsClients || BRAND_INFO.statsClients);
        setStatsYears(settingsRow.statsYears || BRAND_INFO.statsYears);
        setStatsSupport(settingsRow.statsSupport || BRAND_INFO.statsSupport);
        setFacebookUrl(settingsRow.facebookUrl ?? BRAND_INFO.facebookUrl);
        setInstagramUrl(settingsRow.instagramUrl ?? BRAND_INFO.instagramUrl);
        setLinkedinUrl(settingsRow.linkedinUrl ?? BRAND_INFO.linkedinUrl);
      }
    } catch (err) {
      setError(
        getReadableErrorMessage(
          err,
          'Unable to load site settings and admin access records.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setError(null);
    setNotice(null);
    try {
      await saveSiteSettingsAdmin({
        tagline,
        location,
        phoneDisplay,
        whatsappHref,
        email,
        officeTimings,
        heroBadge,
        heroHeadline,
        heroSubtext,
        statsProjects,
        statsClients,
        statsYears,
        statsSupport,
        facebookUrl,
        instagramUrl,
        linkedinUrl,
      });
      setNotice('Website hero, contact details & social links saved to Firestore.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to save site settings.'));
    } finally {
      setSavingSettings(false);
    }
  };

  const handleGrantAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSavingAdmin(true);
    setError(null);
    setNotice(null);
    try {
      const created = await grantAdminAccess(
        newAdminUid,
        newAdminEmail,
        firebaseUser.uid
      );
      setAdmins((prev) => [
        ...prev.filter((a) => a.uid !== created.uid),
        created,
      ]);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNotice(`Granted Admin Portal access to ${created.email}.`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to grant admin access.'));
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleRevokeAdmin = async (uid: string) => {
    setError(null);
    try {
      await revokeAdminAccess(uid);
      setAdmins((prev) => prev.filter((a) => a.uid !== uid));
      setConfirmRevokeUid(null);
      setNotice('Admin access revoked.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to revoke admin access.'));
    }
  };

  const handleToggleUserStatus = async (user: UserProfile) => {
    const nextStatus: AccountStatus =
      user.status === 'active' ? 'suspended' : 'active';
    setUpdatingUid(user.uid);
    setError(null);
    try {
      await updateUserStatusAdmin(user.uid, nextStatus);
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === user.uid ? { ...u, status: nextStatus } : u
        )
      );
      setNotice(`Updated status for ${user.email} to ${nextStatus}.`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to update user status.'));
    } finally {
      setUpdatingUid(null);
    }
  };

  return (
    <div className="space-y-8">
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

      {/* Hero, Stats & Contact Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="qs-card rounded-2xl p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E9F0] pb-4">
          <div className="flex items-center gap-2.5">
            <Settings className="h-5 w-5 text-[#00C2A8]" />
            <h2 className="font-display text-lg font-bold text-[#0A1931]">
              Website Hero, Contact &amp; Footer Settings
            </h2>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadData()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E9F0] bg-white px-3 text-xs font-medium text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#00C2A8] ${
                loading ? 'animate-spin' : ''
              }`}
            />
            <span>Reload</span>
          </button>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#00C2A8]">
            Hero Banner &amp; Counters
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Hero Trust Badge
              </label>
              <input
                type="text"
                maxLength={120}
                value={heroBadge}
                onChange={(e) => setHeroBadge(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Hero Headline
              </label>
              <input
                type="text"
                maxLength={200}
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0A1931]">
              Hero Subtext
            </label>
            <input
              type="text"
              maxLength={300}
              value={heroSubtext}
              onChange={(e) => setHeroSubtext(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Stat: Projects
              </label>
              <input
                type="text"
                maxLength={32}
                value={statsProjects}
                onChange={(e) => setStatsProjects(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Stat: Happy Clients
              </label>
              <input
                type="text"
                maxLength={32}
                value={statsClients}
                onChange={(e) => setStatsClients(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Stat: Years Exp.
              </label>
              <input
                type="text"
                maxLength={32}
                value={statsYears}
                onChange={(e) => setStatsYears(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Stat: Support
              </label>
              <input
                type="text"
                maxLength={32}
                value={statsSupport}
                onChange={(e) => setStatsSupport(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-[#E5E9F0] pt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#00C2A8]">
            Quetta Contact Info &amp; Social Profiles
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Office Address / Location *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Phone Display *
              </label>
              <input
                type="text"
                required
                maxLength={32}
                value={phoneDisplay}
                onChange={(e) => setPhoneDisplay(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Email Address
              </label>
              <input
                type="email"
                maxLength={200}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                WhatsApp Link *
              </label>
              <input
                type="url"
                required
                maxLength={200}
                value={whatsappHref}
                onChange={(e) => setWhatsappHref(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Office Timings
              </label>
              <input
                type="text"
                maxLength={120}
                value={officeTimings}
                onChange={(e) => setOfficeTimings(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Company Tagline *
              </label>
              <input
                type="text"
                required
                maxLength={200}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Facebook URL (https://...)
              </label>
              <input
                type="url"
                maxLength={500}
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                Instagram URL (https://...)
              </label>
              <input
                type="url"
                maxLength={500}
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0A1931]">
                LinkedIn URL (https://...)
              </label>
              <input
                type="url"
                maxLength={500}
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] px-3 text-xs text-[#0A1931]"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={savingSettings}
          className="qs-btn-teal inline-flex h-11 items-center gap-2 rounded-xl px-6 text-xs font-semibold cursor-pointer"
        >
          {savingSettings && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Save All Website Settings</span>
        </button>
      </form>

      {/* Authorized Admins */}
      <section className="qs-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#00C2A8]" />
          <h2 className="font-display text-lg font-bold text-[#0A1931]">
            Authorized Administrators ({admins.length + 1})
          </h2>
        </div>

        <div className="rounded-xl border border-[#00C2A8]/30 bg-[#00C2A8]/8 p-4 text-xs text-[#0A1931]">
          <span className="font-bold">Primary Owner Account:</span>{' '}
          am0772764@gmail.com (always authorized via Firestore security rules)
        </div>

        {admins.length > 0 && (
          <div className="space-y-2.5">
            {admins.map((adm) => (
              <div
                key={adm.uid}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-3.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#0A1931]">{adm.email}</p>
                  <p className="font-mono text-[11px] text-[#555555]">
                    UID: {adm.uid}
                  </p>
                </div>

                {adm.uid !== firebaseUser?.uid && (
                  confirmRevokeUid === adm.uid ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleRevokeAdmin(adm.uid)}
                        className="h-8 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer"
                      >
                        Confirm Revoke
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRevokeUid(null)}
                        className="h-8 rounded-lg border border-[#E5E9F0] bg-white px-2.5 text-xs text-[#555555] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRevokeUid(adm.uid)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Revoke</span>
                    </button>
                  )
                )}
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={handleGrantAdmin}
          className="grid gap-3 rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-4 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            value={newAdminUid}
            onChange={(e) => setNewAdminUid(e.target.value)}
            placeholder="User Firebase UID *"
            className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
          />
          <input
            type="email"
            required
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            placeholder="Team Member Email *"
            className="h-10 rounded-xl border border-[#E5E9F0] bg-white px-3 text-xs text-[#0A1931]"
          />
          <button
            type="submit"
            disabled={savingAdmin}
            className="qs-btn-navy inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold cursor-pointer"
          >
            {savingAdmin ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <UserPlus className="h-3.5 w-3.5" />
            )}
            <span>Grant Admin Access</span>
          </button>
        </form>
      </section>

      {/* Registered User Accounts */}
      <section className="qs-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Users className="h-5 w-5 text-[#00C2A8]" />
          <h2 className="font-display text-lg font-bold text-[#0A1931]">
            Registered Accounts ({users.length})
          </h2>
        </div>

        {users.length === 0 ? (
          <p className="text-xs text-[#555555]">
            No registered user accounts recorded yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {users.map((u) => (
              <div
                key={u.uid}
                className="flex flex-col gap-3 rounded-xl border border-[#E5E9F0] bg-[#F4F6F8] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0A1931]">
                    {u.displayName}{' '}
                    <span className="text-xs font-normal text-[#555555]">
                      ({u.email})
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[#555555]">
                    UID: <span className="font-mono">{u.uid}</span> · Role:{' '}
                    <span className="font-semibold text-[#0A1931]">{u.role}</span> ·{' '}
                    <span
                      className={
                        u.status === 'active'
                          ? 'font-semibold text-emerald-700'
                          : 'font-semibold text-red-600'
                      }
                    >
                      {u.status}
                    </span>
                  </p>
                </div>

                {u.role !== 'admin' && (
                  <button
                    type="button"
                    disabled={updatingUid === u.uid}
                    onClick={() => void handleToggleUserStatus(u)}
                    className="h-9 shrink-0 rounded-lg border border-[#E5E9F0] bg-white px-3.5 text-xs font-semibold text-[#0A1931] hover:border-[#00C2A8] cursor-pointer"
                  >
                    {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
