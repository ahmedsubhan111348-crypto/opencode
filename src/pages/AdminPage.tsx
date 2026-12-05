import { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Inbox,
  KeyRound,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  GENERATED_GALLERY_ASSETS,
  GUJRANWALA_LOCATIONS,
  PROPERTY_TYPES,
  type AdminStatus,
  type AreaUnit,
  type Inquiry,
  type InquiryStatus,
  type ListingStatus,
  type ListingType,
  type Property,
  type PropertyType,
  type SiteSettings,
} from '../types';
import {
  claimAdminSetup,
  createAdminProperty,
  deleteAdminProperty,
  fetchAdminInquiries,
  fetchAdminProperties,
  fetchAdminStatus,
  loginAdmin,
  logoutAdmin,
  saveAdminSettings,
  updateAdminProperty,
  updateInquiryStatus,
} from '../lib/api';
import { formatArea, formatDateShort, formatPKR, statusLabel } from '../lib/format';
import { ResilientImage } from '../components/ResilientImage';

interface AdminPageProps {
  token: string | null;
  onTokenChange: (token: string | null) => void;
  settings: SiteSettings;
  onSettingsUpdated: (next: SiteSettings) => void;
  onFormBusyChange: (busy: boolean) => void;
}

type AdminTab = 'properties' | 'inquiries' | 'settings';

interface PropertyDraft {
  id: string | null;
  title: string;
  description: string;
  propertyType: PropertyType;
  listingType: ListingType;
  location: string;
  addressDetail: string;
  price: string;
  bedrooms: string;
  bathrooms: string;
  area: string;
  areaUnit: AreaUnit;
  coveredAreaSqFt: string;
  images: string[];
  customImageUrl: string;
  amenitiesText: string;
  listingStatus: ListingStatus;
  featured: boolean;
  isDemo: boolean;
}

const EMPTY_DRAFT: PropertyDraft = {
  id: null,
  title: '',
  description: '',
  propertyType: 'House',
  listingType: 'Sale',
  location: 'Citi Housing',
  addressDetail: '',
  price: '',
  bedrooms: '4',
  bathrooms: '5',
  area: '10',
  areaUnit: 'Marla',
  coveredAreaSqFt: '3200',
  images: [GENERATED_GALLERY_ASSETS[0].url],
  customImageUrl: '',
  amenitiesText: '24/7 Gated Security, Underground Utilities, Park Facing',
  listingStatus: 'available',
  featured: false,
  isDemo: false,
};

export function AdminPage({
  token,
  onTokenChange,
  settings,
  onSettingsUpdated,
  onFormBusyChange,
}: AdminPageProps) {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('properties');
  const [properties, setProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [editingDraft, setEditingDraft] = useState<PropertyDraft | null>(null);
  const [savingProp, setSavingProp] = useState(false);

  const [settingsForm, setSettingsForm] = useState<Omit<SiteSettings, 'updatedAt'>>({
    brandName: settings.brandName,
    contactPhone: settings.contactPhone,
    contactEmail: settings.contactEmail,
    whatsappNumber: settings.whatsappNumber,
    address: settings.address,
    officeHours: settings.officeHours,
    socialLinks: { ...settings.socialLinks },
    statistics: { ...settings.statistics },
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const flash = (kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 4200);
  };

  useEffect(() => {
    setSettingsForm({
      brandName: settings.brandName,
      contactPhone: settings.contactPhone,
      contactEmail: settings.contactEmail,
      whatsappNumber: settings.whatsappNumber,
      address: settings.address,
      officeHours: settings.officeHours,
      socialLinks: { ...settings.socialLinks },
      statistics: { ...settings.statistics },
    });
  }, [settings]);

  useEffect(() => {
    let active = true;
    setLoadingStatus(true);
    fetchAdminStatus(token)
      .then((s) => {
        if (!active) return;
        setStatus(s);
        if (!s.authenticated && token) {
          onTokenChange(null);
        }
      })
      .catch(() => {
        if (active) setAuthError('Unable to check admin server status.');
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, [token, onTokenChange]);

  const loadWorkspace = async (authToken: string) => {
    setLoadingData(true);
    try {
      const [propsList, inqList] = await Promise.all([
        fetchAdminProperties(authToken),
        fetchAdminInquiries(authToken),
      ]);
      setProperties(propsList);
      setInquiries(inqList);
    } catch (err) {
      const apiErr = err as Error & { status?: number };
      if (apiErr.status === 401) {
        onTokenChange(null);
        setAuthError('Your session expired. Please sign in again.');
      } else {
        flash('err', apiErr.message || 'Failed to load workspace data.');
      }
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (token && status?.authenticated) {
      void loadWorkspace(token);
    }
  }, [token, status?.authenticated]);

  const handleSetupClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    onFormBusyChange(true);
    try {
      const res = await claimAdminSetup(password);
      onTokenChange(res.token);
      setStatus({ envPasscodeConfigured: false, claimed: true, authenticated: true });
      setPassword('');
      setConfirmPassword('');
      flash('ok', 'Admin password claimed and hashed securely on the server.');
    } catch (err) {
      setAuthError((err as Error).message || 'Could not claim admin setup.');
    } finally {
      setAuthBusy(false);
      onFormBusyChange(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setAuthError('Please enter your admin password.');
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    onFormBusyChange(true);
    try {
      const res = await loginAdmin(password);
      onTokenChange(res.token);
      setStatus((prev) =>
        prev
          ? { ...prev, authenticated: true }
          : { envPasscodeConfigured: false, claimed: true, authenticated: true }
      );
      setPassword('');
    } catch (err) {
      setAuthError((err as Error).message || 'Sign-in failed.');
    } finally {
      setAuthBusy(false);
      onFormBusyChange(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await logoutAdmin(token).catch(() => undefined);
    }
    onTokenChange(null);
    setProperties([]);
    setInquiries([]);
  };

  const openEditProperty = (p: Property) => {
    setEditingDraft({
      id: p.id,
      title: p.title,
      description: p.description,
      propertyType: p.propertyType,
      listingType: p.listingType,
      location: p.location,
      addressDetail: p.addressDetail,
      price: String(p.price),
      bedrooms: String(p.bedrooms),
      bathrooms: String(p.bathrooms),
      area: String(p.area),
      areaUnit: p.areaUnit,
      coveredAreaSqFt: p.coveredAreaSqFt ? String(p.coveredAreaSqFt) : '',
      images: [...p.images],
      customImageUrl: '',
      amenitiesText: p.amenities.join(', '),
      listingStatus: p.listingStatus,
      featured: p.featured,
      isDemo: p.isDemo,
    });
  };

  const toggleAssetImage = (url: string) => {
    setEditingDraft((d) => {
      if (!d) return d;
      const exists = d.images.includes(url);
      if (exists && d.images.length === 1) return d;
      return {
        ...d,
        images: exists ? d.images.filter((i) => i !== url) : [...d.images, url],
      };
    });
  };

  const addCustomImageUrl = () => {
    if (!editingDraft) return;
    const trimmed = editingDraft.customImageUrl.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('https://')) {
      flash('err', 'Custom image URLs must start with https://');
      return;
    }
    setEditingDraft({
      ...editingDraft,
      images: [...editingDraft.images, trimmed],
      customImageUrl: '',
    });
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingDraft) return;

    const priceNum = Number(editingDraft.price);
    const areaNum = Number(editingDraft.area);
    const bedsNum = Number(editingDraft.bedrooms || 0);
    const bathsNum = Number(editingDraft.bathrooms || 0);
    const coveredNum = editingDraft.coveredAreaSqFt ? Number(editingDraft.coveredAreaSqFt) : undefined;

    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      flash('err', 'Enter a valid price in PKR.');
      return;
    }
    if (!Number.isFinite(areaNum) || areaNum <= 0) {
      flash('err', 'Enter a valid property area size.');
      return;
    }

    const payload: Omit<Property, 'id' | 'createdAt'> = {
      title: editingDraft.title.trim(),
      description: editingDraft.description.trim(),
      propertyType: editingDraft.propertyType,
      listingType: editingDraft.listingType,
      location: editingDraft.location.trim(),
      addressDetail: editingDraft.addressDetail.trim(),
      price: priceNum,
      bedrooms: Math.max(0, Math.round(bedsNum)),
      bathrooms: Math.max(0, Math.round(bathsNum)),
      area: areaNum,
      areaUnit: editingDraft.areaUnit,
      ...(coveredNum && Number.isFinite(coveredNum) && coveredNum > 0
        ? { coveredAreaSqFt: coveredNum }
        : {}),
      images: editingDraft.images,
      amenities: editingDraft.amenitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      listingStatus: editingDraft.listingStatus,
      featured: editingDraft.featured,
      isDemo: editingDraft.isDemo,
    };

    setSavingProp(true);
    onFormBusyChange(true);
    try {
      if (editingDraft.id) {
        const updated = await updateAdminProperty(token, editingDraft.id, payload);
        setProperties((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        flash('ok', `Updated "${updated.title}".`);
      } else {
        const created = await createAdminProperty(token, payload);
        setProperties((prev) => [created, ...prev]);
        flash('ok', `Published "${created.title}".`);
      }
      setEditingDraft(null);
    } catch (err) {
      flash('err', (err as Error).message || 'Could not save property.');
    } finally {
      setSavingProp(false);
      onFormBusyChange(false);
    }
  };

  const handleDeleteProperty = async (p: Property) => {
    if (!token) return;
    try {
      await deleteAdminProperty(token, p.id);
      setProperties((prev) => prev.filter((item) => item.id !== p.id));
      flash('ok', `Removed "${p.title}".`);
    } catch (err) {
      flash('err', (err as Error).message || 'Delete failed.');
    }
  };

  const handleInquiryStatus = async (id: string, nextStatus: InquiryStatus) => {
    if (!token) return;
    try {
      const updated = await updateInquiryStatus(token, id, nextStatus);
      setInquiries((prev) => prev.map((item) => (item.id === id ? updated : item)));
      flash('ok', `Inquiry ${updated.referenceCode} marked ${statusLabel(nextStatus)}.`);
    } catch (err) {
      flash('err', (err as Error).message || 'Could not update status.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingSettings(true);
    onFormBusyChange(true);
    try {
      const updated = await saveAdminSettings(token, settingsForm);
      onSettingsUpdated(updated);
      flash('ok', 'Site settings saved and live across ZeroG Estates.');
    } catch (err) {
      flash('err', (err as Error).message || 'Could not save settings.');
    } finally {
      setSavingSettings(false);
      onFormBusyChange(false);
    }
  };

  if (loadingStatus) {
    return (
      <div className="px-4 py-24 text-center">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#22d3ee]" />
        <p className="mt-3 text-sm text-[#9aa3c7]">Checking Admin Console status...</p>
      </div>
    );
  }

  if (!token || !status?.authenticated) {
    const needsSetup = status && !status.envPasscodeConfigured && !status.claimed;
    return (
      <div className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md glass-panel p-7 sm:p-9 space-y-6 text-left">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#3b6cff] to-[#22d3ee] text-white shadow-[0_0_28px_rgba(59,108,255,0.55)]">
            {needsSetup ? <ShieldCheck className="h-6 w-6" /> : <KeyRound className="h-6 w-6" />}
          </div>

          <div className="text-center">
            <p className="text-xs font-semibold text-[#22d3ee]">
              {needsSetup ? 'First-Run Security Setup' : 'Protected Workspace'}
            </p>
            <h1 className="hd mt-2 text-3xl">
              {needsSetup ? 'Claim Admin Console' : 'Admin Sign In'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#9aa3c7]">
              {needsSetup
                ? 'Choose a strong password to protect listings, site settings, and private customer inquiries. It is hashed with scrypt on the server, and this setup form locks immediately afterward.'
                : 'Sign in to manage property listings, review private customer inquiries, and update official contact details.'}
            </p>
          </div>

          <form onSubmit={needsSetup ? handleSetupClaim : handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
              >
                {needsSetup ? 'Create Admin Password (min 8 chars)' : 'Admin Password / Passcode'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="glass-input h-12 w-full px-4 text-sm"
              />
            </div>

            {needsSetup && (
              <div>
                <label
                  htmlFor="admin-confirm"
                  className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="glass-input h-12 w-full px-4 text-sm"
                />
              </div>
            )}

            {authError && (
              <p
                role="alert"
                className="rounded-[14px] border border-[#f87171]/40 bg-[#7f1d1d]/30 px-3.5 py-2.5 text-xs font-medium text-[#fecaca]"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="btn-primary-zerog flex min-h-[48px] w-full items-center justify-center gap-2 disabled:opacity-60"
            >
              {authBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : needsSetup ? (
                'Set Admin Password & Continue'
              ) : (
                'Sign In to Console'
              )}
            </button>
          </form>

          <p className="text-center text-[11.5px] leading-relaxed text-[#9aa3c7]">
            Sessions are kept strictly in browser memory for security. You can also configure{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-[#eef1ff]">
              ADMIN_PASSCODE
            </code>{' '}
            in server environment secrets.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-10 pb-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1200px] space-y-6">
        {/* Centered Header + Sign Out */}
        <div className="text-center space-y-4">
          <p className="text-xs font-semibold text-[#22d3ee]">Authenticated Session</p>
          <h1 className="hd hd-section">ZeroG Admin Console</h1>
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={handleLogout}
              className="btn-glass-zerog inline-flex min-h-[38px] items-center gap-2 px-4 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-[18px] px-4 py-3 text-sm font-medium backdrop-blur-xl ${
              toast.kind === 'ok'
                ? 'border border-[#34d399]/35 bg-[#064e3b]/45 text-[#a7f3d0]'
                : 'border border-[#f87171]/40 bg-[#7f1d1d]/40 text-[#fecaca]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {toast.kind === 'ok' && <CheckCircle2 className="h-4 w-4" />}
              {toast.text}
            </span>
            <button type="button" onClick={() => setToast(null)} aria-label="Dismiss message">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Workspace Pill Tabs */}
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Admin sections"
            className="inline-flex flex-wrap justify-center gap-2 rounded-full border border-white/14 bg-white/6 p-1.5 backdrop-blur-xl"
          >
            {[
              { id: 'properties' as const, label: `Properties (${properties.length})`, icon: Building2 },
              { id: 'inquiries' as const, label: `Inquiries (${inquiries.length})`, icon: Inbox },
              { id: 'settings' as const, label: 'Site Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 text-xs font-bold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-[#3b6cff] to-[#22d3ee] text-white shadow-[0_6px_18px_-6px_rgba(59,108,255,0.7)]'
                      : 'text-[#9aa3c7] hover:text-[#eef1ff]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {loadingData ? (
          <div className="glass-panel p-12 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#22d3ee]" />
          </div>
        ) : tab === 'properties' ? (
          <div className="space-y-5 text-left">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#9aa3c7]">
                Add verified Gujranwala properties, edit sample listings, or uncheck{' '}
                <strong className="text-[#eef1ff]">Demo Listing</strong> once verified.
              </p>
              <button
                type="button"
                onClick={() => setEditingDraft({ ...EMPTY_DRAFT })}
                className="btn-primary-zerog inline-flex min-h-[42px] self-start sm:self-auto items-center gap-1.5 px-5 text-xs whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                Add Property
              </button>
            </div>

            {editingDraft && (
              <form onSubmit={handleSaveProperty} className="glass-panel p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="font-display text-lg font-extrabold text-[#eef1ff]">
                    {editingDraft.id ? 'Edit Property Listing' : 'New Property Listing'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingDraft(null)}
                    aria-label="Close editor"
                    className="rounded-full p-1.5 text-[#9aa3c7] hover:bg-white/10 hover:text-[#eef1ff]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={editingDraft.title}
                      onChange={(e) => setEditingDraft({ ...editingDraft, title: e.target.value })}
                      placeholder="e.g. Modern 10-Marla Corner House"
                      className="glass-input h-11 w-full px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                      Price (PKR) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={editingDraft.price}
                      onChange={(e) => setEditingDraft({ ...editingDraft, price: e.target.value })}
                      placeholder="42000000"
                      className="glass-input h-11 w-full px-3.5 text-sm tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                      Property Type
                    </label>
                    <select
                      value={editingDraft.propertyType}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          propertyType: e.target.value as PropertyType,
                        })
                      }
                      className="glass-input h-11 w-full px-3.5 text-sm"
                    >
                      {PROPERTY_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                      Sale / Rent
                    </label>
                    <select
                      value={editingDraft.listingType}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          listingType: e.target.value as ListingType,
                        })
                      }
                      className="glass-input h-11 w-full px-3.5 text-sm"
                    >
                      <option value="Sale">Sale</option>
                      <option value="Rent">Rent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                      Neighborhood
                    </label>
                    <select
                      value={editingDraft.location}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, location: e.target.value })
                      }
                      className="glass-input h-11 w-full px-3.5 text-sm"
                    >
                      {GUJRANWALA_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                      Full Address Detail *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={editingDraft.addressDetail}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, addressDetail: e.target.value })
                      }
                      placeholder="Block C, Near Central Park, Wapda Town, Gujranwala"
                      className="glass-input h-11 w-full px-3.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                      Status
                    </label>
                    <select
                      value={editingDraft.listingStatus}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          listingStatus: e.target.value as ListingStatus,
                        })
                      }
                      className="glass-input h-11 w-full px-3.5 text-sm"
                    >
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="sold">Sold</option>
                      <option value="draft">Draft (hidden)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                        Area *
                      </label>
                      <input
                        type="number"
                        required
                        step="0.5"
                        min={0.5}
                        value={editingDraft.area}
                        onChange={(e) =>
                          setEditingDraft({ ...editingDraft, area: e.target.value })
                        }
                        className="glass-input h-11 w-full px-3 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                        Unit
                      </label>
                      <select
                        value={editingDraft.areaUnit}
                        onChange={(e) =>
                          setEditingDraft({
                            ...editingDraft,
                            areaUnit: e.target.value as AreaUnit,
                          })
                        }
                        className="glass-input h-11 w-full px-3 text-sm"
                      >
                        <option value="Marla">Marla</option>
                        <option value="Kanal">Kanal</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                        Bedrooms
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={editingDraft.bedrooms}
                        onChange={(e) =>
                          setEditingDraft({ ...editingDraft, bedrooms: e.target.value })
                        }
                        className="glass-input h-11 w-full px-3 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                        Bathrooms
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={editingDraft.bathrooms}
                        onChange={(e) =>
                          setEditingDraft({ ...editingDraft, bathrooms: e.target.value })
                        }
                        className="glass-input h-11 w-full px-3 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                      Covered Area (sq ft)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editingDraft.coveredAreaSqFt}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, coveredAreaSqFt: e.target.value })
                      }
                      placeholder="Optional"
                      className="glass-input h-11 w-full px-3.5 text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={15}
                    value={editingDraft.description}
                    onChange={(e) =>
                      setEditingDraft({ ...editingDraft, description: e.target.value })
                    }
                    className="glass-input w-full px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                    Amenities (comma separated)
                  </label>
                  <input
                    type="text"
                    value={editingDraft.amenitiesText}
                    onChange={(e) =>
                      setEditingDraft({ ...editingDraft, amenitiesText: e.target.value })
                    }
                    className="glass-input h-11 w-full px-3.5 text-sm"
                  />
                </div>

                <div className="space-y-2.5">
                  <label className="block text-xs font-semibold text-[#eef1ff]">
                    Property Images ({editingDraft.images.length} selected)
                  </label>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                    {GENERATED_GALLERY_ASSETS.map((asset) => {
                      const selected = editingDraft.images.includes(asset.url);
                      return (
                        <button
                          key={asset.url}
                          type="button"
                          onClick={() => toggleAssetImage(asset.url)}
                          className={`relative aspect-[4/3] overflow-hidden rounded-[12px] border-2 transition-all ${
                            selected
                              ? 'border-[#22d3ee] ring-2 ring-[#3b6cff]/50'
                              : 'border-white/10 opacity-55 hover:opacity-100'
                          }`}
                        >
                          <ResilientImage
                            src={asset.url}
                            alt={asset.label}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={editingDraft.customImageUrl}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, customImageUrl: e.target.value })
                      }
                      placeholder="Optional external https:// image URL"
                      className="glass-input h-10 flex-1 px-3.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={addCustomImageUrl}
                      className="btn-glass-zerog h-10 px-4 text-xs"
                    >
                      Add URL
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-1 text-xs font-semibold text-[#eef1ff]">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editingDraft.featured}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, featured: e.target.checked })
                      }
                      className="h-4 w-4 rounded accent-[#3b6cff]"
                    />
                    Featured on Home Page
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editingDraft.isDemo}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, isDemo: e.target.checked })
                      }
                      className="h-4 w-4 rounded accent-[#3b6cff]"
                    />
                    Mark as Demonstration Listing
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditingDraft(null)}
                    className="btn-glass-zerog h-10 px-5 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProp}
                    className="btn-primary-zerog inline-flex h-10 items-center gap-1.5 px-5 text-xs disabled:opacity-60"
                  >
                    {savingProp ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    Save Listing
                  </button>
                </div>
              </form>
            )}

            <div className="glass-panel overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-white/10 text-xs font-semibold text-[#9aa3c7]">
                  <tr>
                    <th className="px-5 py-3.5">Property</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">Type</th>
                    <th className="px-4 py-3.5">Size</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {properties.map((p) => (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-14 shrink-0 overflow-hidden rounded-[10px] bg-[#0a1230]">
                            <ResilientImage
                              src={p.images[0] ?? ''}
                              alt={p.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-[#eef1ff]">{p.title}</p>
                            <p className="text-[11.5px] text-[#9aa3c7]">
                              For {p.listingType}
                              {p.featured ? ' · Featured' : ''}
                              {p.isDemo ? ' · Demo' : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[#9aa3c7]">{p.location}</td>
                      <td className="px-4 py-3.5 text-[#9aa3c7]">{p.propertyType}</td>
                      <td className="px-4 py-3.5 tabular-nums text-[#9aa3c7]">
                        {formatArea(p.area, p.areaUnit)}
                      </td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums text-[#eef1ff]">
                        {formatPKR(p.price, p.listingType)}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-[#22d3ee]">
                        {statusLabel(p.listingStatus)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProperty(p)}
                            aria-label={`Edit ${p.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#9aa3c7] hover:bg-white/10 hover:text-[#eef1ff]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProperty(p)}
                            aria-label={`Delete ${p.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#9aa3c7] hover:bg-[#7f1d1d]/40 hover:text-[#fca5a5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'inquiries' ? (
          <div className="space-y-4 text-left">
            {inquiries.length === 0 ? (
              <div className="glass-panel p-12 text-center space-y-2">
                <p className="font-display text-lg font-extrabold text-[#eef1ff]">
                  No inquiries yet
                </p>
                <p className="text-sm text-[#9aa3c7]">
                  Submitted contact and property inquiries will appear here privately.
                </p>
              </div>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="glass-panel p-5 sm:p-6 space-y-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#22d3ee] tabular-nums">
                        {inq.referenceCode} · {formatDateShort(inq.createdAt)} · {inq.interestedIn}
                      </p>
                      <h3 className="mt-0.5 font-display text-lg font-extrabold text-[#eef1ff]">
                        {inq.fullName}
                      </h3>
                      <p className="text-xs text-[#9aa3c7] tabular-nums">
                        {inq.phone} · {inq.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <label htmlFor={`status-${inq.id}`} className="sr-only">
                        Inquiry status
                      </label>
                      <select
                        id={`status-${inq.id}`}
                        value={inq.status}
                        onChange={(e) =>
                          void handleInquiryStatus(inq.id, e.target.value as InquiryStatus)
                        }
                        className="glass-input h-10 px-3.5 text-xs font-semibold"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="resolved">Resolved</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>

                  <p className="text-xs font-medium text-[#9aa3c7]">
                    Preferred Area:{' '}
                    <strong className="text-[#eef1ff]">{inq.preferredLocation}</strong>
                    {' · '}
                    Budget: <strong className="text-[#eef1ff]">{inq.budget}</strong>
                    {inq.propertyTitle && (
                      <>
                        {' · '}
                        Listing: <strong className="text-[#eef1ff]">{inq.propertyTitle}</strong>
                      </>
                    )}
                  </p>
                  <p className="border-t border-white/10 pt-3 text-sm leading-relaxed text-[#eef1ff]">
                    {inq.message}
                  </p>
                </div>
              ))
            )}
          </div>
        ) : (
          <form onSubmit={handleSaveSettings} className="glass-panel p-6 sm:p-8 space-y-6 text-left">
            <div>
              <h3 className="font-display text-xl font-extrabold text-[#eef1ff]">
                Brand &amp; Contact Information
              </h3>
              <p className="mt-1 text-xs text-[#9aa3c7]">
                Updates appear immediately across the header, footer, Contact page, and WhatsApp
                buttons.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                  Brand Name
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.brandName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, brandName: e.target.value })
                  }
                  className="glass-input h-11 w-full px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                  Office Phone
                </label>
                <input
                  type="tel"
                  value={settingsForm.contactPhone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactPhone: e.target.value })
                  }
                  placeholder="+92 3XX XXXXXXX"
                  className="glass-input h-11 w-full px-3.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={settingsForm.contactEmail}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                  }
                  placeholder="hello@yourdomain.com"
                  className="glass-input h-11 w-full px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                  WhatsApp Number (with country code)
                </label>
                <input
                  type="tel"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                  }
                  placeholder="+923XXXXXXXXX"
                  className="glass-input h-11 w-full px-3.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                  Office Address
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.address}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, address: e.target.value })
                  }
                  className="glass-input h-11 w-full px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                  Office Hours
                </label>
                <input
                  type="text"
                  value={settingsForm.officeHours}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, officeHours: e.target.value })
                  }
                  className="glass-input h-11 w-full px-3.5 text-sm"
                />
              </div>
            </div>

            <div className="border-t border-white/10 pt-5">
              <h4 className="font-display text-base font-extrabold text-[#eef1ff] mb-3">
                Homepage Statistics
              </h4>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { key: 'propertiesListed' as const, label: 'Properties Listed' },
                  { key: 'areasCovered' as const, label: 'Areas Covered' },
                  { key: 'happyClients' as const, label: 'Happy Clients' },
                  { key: 'yearsOfExperience' as const, label: 'Years Experience' },
                ].map((stat) => (
                  <div key={stat.key}>
                    <label className="block text-xs font-semibold text-[#eef1ff] mb-1.5">
                      {stat.label}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={settingsForm.statistics[stat.key]}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          statistics: {
                            ...settingsForm.statistics,
                            [stat.key]: Math.max(0, Number(e.target.value) || 0),
                          },
                        })
                      }
                      className="glass-input h-11 w-full px-3.5 text-sm tabular-nums"
                    />
                  </div>
                ))}
              </div>
              <label className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#eef1ff]">
                <input
                  type="checkbox"
                  checked={settingsForm.statistics.isDemoValues}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      statistics: {
                        ...settingsForm.statistics,
                        isDemoValues: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 rounded accent-[#3b6cff]"
                />
                Display disclosure noting these statistics are demonstration values
              </label>
            </div>

            <div className="border-t border-white/10 pt-5">
              <h4 className="font-display text-base font-extrabold text-[#eef1ff] mb-3">
                Social Links (optional HTTPS URLs)
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(['instagram', 'facebook', 'linkedin', 'youtube'] as const).map((net) => (
                  <div key={net}>
                    <label className="block text-xs font-semibold text-[#eef1ff] capitalize mb-1.5">
                      {net}
                    </label>
                    <input
                      type="url"
                      value={settingsForm.socialLinks[net]}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          socialLinks: {
                            ...settingsForm.socialLinks,
                            [net]: e.target.value,
                          },
                        })
                      }
                      placeholder={`https://${net}.com/...`}
                      className="glass-input h-11 w-full px-3.5 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end border-t border-white/10 pt-4">
              <button
                type="submit"
                disabled={savingSettings}
                className="btn-primary-zerog inline-flex min-h-[46px] items-center gap-2 px-7 disabled:opacity-60"
              >
                {savingSettings ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Site Settings
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
