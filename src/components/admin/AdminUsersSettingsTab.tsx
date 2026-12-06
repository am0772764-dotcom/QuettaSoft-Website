import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Settings,
  Users,
} from 'lucide-react';
import { BRAND_INFO } from '../../data/siteContent';
import {
  fetchAllUsersAdmin,
  fetchPublicSiteSettings,
  saveSiteSettingsAdmin,
  updateUserStatusAdmin,
} from '../../lib/firestoreContent';
import { getReadableErrorMessage } from '../../lib/firestoreErrors';
import type { AccountStatus, UserProfile } from '../../types/content';

export function AdminUsersSettingsTab() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const [tagline, setTagline] = useState<string>(BRAND_INFO.tagline);
  const [phoneDisplay, setPhoneDisplay] = useState<string>(BRAND_INFO.phoneDisplay);
  const [whatsappHref, setWhatsappHref] = useState<string>(BRAND_INFO.whatsappHref);
  const [location, setLocation] = useState<string>(BRAND_INFO.location);
  const [savingSettings, setSavingSettings] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [userRows, settingsRow] = await Promise.all([
        fetchAllUsersAdmin(),
        fetchPublicSiteSettings(),
      ]);
      setUsers(userRows);
      if (settingsRow) {
        setTagline(settingsRow.tagline);
        setPhoneDisplay(settingsRow.phoneDisplay);
        setWhatsappHref(settingsRow.whatsappHref);
        setLocation(settingsRow.location);
      }
    } catch (err) {
      setError(
        getReadableErrorMessage(
          err,
          'Unable to load users and site settings from Firestore.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleToggleUserStatus = async (user: UserProfile) => {
    const nextStatus: AccountStatus =
      user.status === 'active' ? 'suspended' : 'active';
    setUpdatingUid(user.uid);
    setError(null);
    setNotice(null);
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

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setError(null);
    setNotice(null);
    try {
      await saveSiteSettingsAdmin({
        tagline,
        phoneDisplay,
        whatsappHref,
        location,
      });
      setNotice('Public site settings saved to Cloud Firestore.');
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Failed to save site settings.'));
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <section className="space-y-8">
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

      {/* Registered Users */}
      <div className="g-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-[#4285F4]" />
            <h2 className="text-lg font-semibold text-[#202124]">
              Registered Accounts (
              <span className="tabular-nums">{users.length}</span>)
            </h2>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadData()}
            className="g-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#4285F4] ${
                loading ? 'animate-spin' : ''
              }`}
            />
            <span>Refresh</span>
          </button>
        </div>

        {users.length === 0 ? (
          <div className="rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-8 text-center text-sm text-[#5F6368]">
            No registered student or admin profiles found yet.
          </div>
        ) : (
          <div className="space-y-3">
            {users.map((u) => (
              <div
                key={u.uid}
                className="flex flex-col gap-3 rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-[#202124]">
                    {u.displayName}{' '}
                    <span className="text-xs font-normal text-[#5F6368]">
                      ({u.email})
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[#5F6368]">
                    Role:{' '}
                    <span className="font-semibold text-[#174EA6]">
                      {u.role}
                    </span>{' '}
                    · Status:{' '}
                    <span
                      className={
                        u.status === 'active'
                          ? 'font-semibold text-[#188038]'
                          : 'font-semibold text-[#D93025]'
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
                    className="g-btn-secondary inline-flex min-h-[34px] items-center rounded-lg px-3.5 py-1.5 text-xs font-medium disabled:opacity-60 shrink-0"
                  >
                    {u.status === 'active' ? 'Suspend Account' : 'Reactivate'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Site Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="g-card rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <Settings className="h-5 w-5 text-[#4285F4]" />
          <h2 className="text-lg font-semibold text-[#202124]">
            Public Site Settings
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-tagline"
              className="block text-xs font-medium text-[#202124]"
            >
              Company Tagline
            </label>
            <input
              id="settings-tagline"
              type="text"
              required
              maxLength={200}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="settings-location"
              className="block text-xs font-medium text-[#202124]"
            >
              Location Text
            </label>
            <input
              id="settings-location"
              type="text"
              required
              maxLength={160}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="settings-phone"
              className="block text-xs font-medium text-[#202124]"
            >
              Display Phone
            </label>
            <input
              id="settings-phone"
              type="text"
              required
              maxLength={32}
              value={phoneDisplay}
              onChange={(e) => setPhoneDisplay(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="settings-whatsapp"
              className="block text-xs font-medium text-[#202124]"
            >
              WhatsApp Link
            </label>
            <input
              id="settings-whatsapp"
              type="url"
              required
              maxLength={200}
              value={whatsappHref}
              onChange={(e) => setWhatsappHref(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#DADCE0] bg-[#F8FAFD] px-3 text-xs text-[#202124] focus:border-[#4285F4] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingSettings}
          className="g-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-5 py-2 text-xs font-semibold disabled:opacity-60"
        >
          {savingSettings && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Save Site Settings</span>
        </button>
      </form>
    </section>
  );
}
