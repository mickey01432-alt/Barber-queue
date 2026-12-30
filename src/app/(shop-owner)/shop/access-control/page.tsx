'use client';

import { useState, useEffect } from 'react';
import {
  ShieldCheck, Users, Eye, PlusCircle, DollarSign,
  Calendar, Settings, Scissors, Coffee,
  Save, RotateCcw, Check, AlertTriangle, ChevronDown,
  ChevronUp, Lock, Unlock, Info
} from 'lucide-react';
import { mockBarbers } from '@/lib/mock-data';
import {
  fetchBarbersWithStatus,
  fetchBarberPermissionsForShop,
  saveBarberPermissionsForShop,
} from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { cn, getInitials } from '@/lib/utils';
import type { BarberWithStatus } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────
export type FeatureKey =
  | 'view_queue'
  | 'manage_queue'
  | 'add_walkins'
  | 'complete_skip'
  | 'view_appointments'
  | 'manage_appointments'
  | 'view_earnings'
  | 'manage_break_leave'
  | 'view_customer_details'
  | 'view_other_barbers'
  | 'shop_settings';

interface Feature {
  key: FeatureKey;
  label: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  critical?: boolean;
}

// ─── Feature definitions ──────────────────────────────────────────────────────
const FEATURES: Feature[] = [
  { key: 'view_queue',            label: 'View Queue',              description: 'See the live queue list and positions',         icon: <Eye size={14} />,        category: 'Queue' },
  { key: 'manage_queue',          label: 'Manage Queue',            description: 'Re-order, hold, or remove queue entries',      icon: <Users size={14} />,      category: 'Queue' },
  { key: 'add_walkins',           label: 'Add Walk-ins',            description: 'Create new walk-in tokens directly',           icon: <PlusCircle size={14} />, category: 'Queue' },
  { key: 'complete_skip',         label: 'Complete / Skip Tokens',  description: 'Mark service done or skip a customer',         icon: <Scissors size={14} />,   category: 'Queue' },
  { key: 'view_appointments',     label: 'View Appointments',       description: 'See scheduled appointments in calendar',       icon: <Calendar size={14} />,   category: 'Appointments' },
  { key: 'manage_appointments',   label: 'Manage Appointments',     description: 'Confirm, reschedule, or cancel bookings',      icon: <Calendar size={14} />,   category: 'Appointments' },
  { key: 'view_earnings',         label: 'View Earnings',           description: 'See own earnings and service history',         icon: <DollarSign size={14} />, category: 'Financials' },
  { key: 'manage_break_leave',    label: 'Manage Break / Leave',    description: 'Start/end breaks and request leave',           icon: <Coffee size={14} />,     category: 'Personal' },
  { key: 'view_customer_details', label: 'View Customer Details',   description: 'See full customer name and phone number',      icon: <Eye size={14} />,        category: 'Advanced' },
  { key: 'view_other_barbers',    label: 'View Other Barbers',      description: "See other barbers' queue and status",          icon: <Users size={14} />,      category: 'Advanced' },
  { key: 'shop_settings',         label: 'Shop Settings Access',    description: 'Access shop settings (read-only)',             icon: <Settings size={14} />,   category: 'Advanced', critical: true },
];

// ─── Presets ──────────────────────────────────────────────────────────────────
type Preset = 'full' | 'standard' | 'limited' | 'readonly';

const PRESETS: Record<Preset, { label: string; color: string; permissions: FeatureKey[] }> = {
  full:     { label: 'Full Access', color: 'var(--success)',       permissions: FEATURES.map(f => f.key) },
  standard: { label: 'Standard',    color: 'var(--primary-light)', permissions: ['view_queue','manage_queue','add_walkins','complete_skip','view_appointments','manage_appointments','view_earnings','manage_break_leave','view_customer_details'] },
  limited:  { label: 'Limited',     color: 'var(--warning)',       permissions: ['view_queue','complete_skip','manage_break_leave','view_appointments'] },
  readonly: { label: 'Read Only',   color: 'var(--text-muted)',    permissions: ['view_queue','view_appointments'] },
};

type PermMap = Record<string, Record<FeatureKey, boolean>>;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const buildDefaultPermissions = (barberList: BarberWithStatus[]): PermMap => {
  const map: PermMap = {};
  for (const b of barberList) {
    const perms = {} as Record<FeatureKey, boolean>;
    for (const f of FEATURES) perms[f.key] = PRESETS.standard.permissions.includes(f.key);
    map[b.id] = perms;
  }
  return map;
};

const detectPreset = (perms: Record<FeatureKey, boolean>): Preset | 'custom' => {
  for (const [preset, def] of Object.entries(PRESETS) as [Preset, (typeof PRESETS)[Preset]][]) {
    const enabledKeys = FEATURES.map(f => f.key).filter(k => perms[k]);
    if (enabledKeys.length === def.permissions.length && enabledKeys.every(k => def.permissions.includes(k)))
      return preset;
  }
  return 'custom';
};

const groupedFeatures = FEATURES.reduce<Record<string, Feature[]>>((acc, f) => {
  (acc[f.category] ??= []).push(f);
  return acc;
}, {});

// ─── Component ────────────────────────────────────────────────────────────────
export default function AccessControlPage() {
  const currentUser = useCurrentUser();
  const shopId = currentUser.shop?.id ?? (isSupabaseConfigured() ? '' : 'shop-1');

  const [barbers, setBarbers] = useState<BarberWithStatus[]>(isSupabaseConfigured() ? [] : mockBarbers);
  const [permissions, setPermissions] = useState<PermMap>(() =>
    buildDefaultPermissions(isSupabaseConfigured() ? [] : mockBarbers)
  );
  const [savedPermissions, setSavedPermissions] = useState<PermMap>(() =>
    buildDefaultPermissions(isSupabaseConfigured() ? [] : mockBarbers)
  );
  const [expandedBarber, setExpandedBarber] = useState<string | null>(
    isSupabaseConfigured() ? null : (mockBarbers[0]?.id ?? null)
  );
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!shopId || !isSupabaseConfigured()) return;
    let active = true;
    Promise.all([
      fetchBarbersWithStatus(shopId),
      fetchBarberPermissionsForShop(shopId),
    ])
      .then(([bList, remotePerms]) => {
        if (!active) return;
        const defaults = buildDefaultPermissions(bList);
        for (const b of bList) {
          if (remotePerms[b.id]) {
            defaults[b.id] = { ...defaults[b.id], ...(remotePerms[b.id] as Record<FeatureKey, boolean>) };
          }
        }
        setBarbers(bList);
        setPermissions(defaults);
        setSavedPermissions(JSON.parse(JSON.stringify(defaults)));
        setExpandedBarber(prev => prev ?? bList[0]?.id ?? null);
      })
      .catch(err => {
        if (active) setSaveError(err instanceof Error ? err.message : 'Failed to load permissions.');
      });
    return () => {
      active = false;
    };
  }, [shopId]);

  const isDirty = JSON.stringify(permissions) !== JSON.stringify(savedPermissions);

  const toggle = (barberId: string, key: FeatureKey) =>
    setPermissions(prev => ({ ...prev, [barberId]: { ...prev[barberId], [key]: !prev[barberId][key] } }));

  const applyPreset = (barberId: string, preset: Preset) => {
    const enabled = new Set(PRESETS[preset].permissions);
    const newPerms = {} as Record<FeatureKey, boolean>;
    for (const f of FEATURES) newPerms[f.key] = enabled.has(f.key);
    setPermissions(prev => ({ ...prev, [barberId]: newPerms }));
  };

  const handleSave = async () => {
    setSaveError(null);
    try {
      if (shopId && isSupabaseConfigured()) {
        await saveBarberPermissionsForShop(shopId, permissions);
      }
      setSavedPermissions(JSON.parse(JSON.stringify(permissions)));
      setSaveSuccess('Access control settings saved successfully!');
      setTimeout(() => setSaveSuccess(null), 3500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save access control settings.');
    }
  };

  const handleReset = () => setPermissions(JSON.parse(JSON.stringify(savedPermissions)));

  const countEnabled = (barberId: string) =>
    Object.values(permissions[barberId] ?? {}).filter(Boolean).length;

  return (
    <div style={{ animation: 'fadeIn var(--transition-base) ease-out' }}>

      {/* ── Page Header ── */}
      <div className="page-header" style={{ marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <ShieldCheck size={24} color="var(--primary-light)" />
            Access Control
          </h1>
          <p className="page-subtitle">Control which features each barber can access in their portal.</p>
        </div>
        <div className="flex gap-3">
          {isDirty && (
            <button className="btn btn-outline" onClick={handleReset}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <RotateCcw size={15} /> Discard Changes
            </button>
          )}
          <button
            className={cn('btn', isDirty ? 'btn-primary' : 'btn-outline')}
            onClick={handleSave} disabled={!isDirty}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Save size={15} /> Save Changes
          </button>
        </div>
      </div>

      {/* ── Alerts ── */}
      {saveError && (
        <div style={{ background: 'rgba(255,118,117,0.12)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3) var(--space-4)', marginBottom: 'var(--space-5)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--danger)' }}>
          <AlertTriangle size={15} /> {saveError}
        </div>
      )}
      {saveSuccess && (
        <div style={{ background: 'rgba(93,140,102,0.12)', border: '1px solid var(--success)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3) var(--space-4)', marginBottom: 'var(--space-5)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--success)' }}>
          <Check size={15} /> {saveSuccess}
        </div>
      )}
      {isDirty && !saveSuccess && (
        <div style={{ background: 'rgba(212,163,89,0.1)', border: '1px solid var(--warning)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3) var(--space-4)', marginBottom: 'var(--space-5)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--warning)' }}>
          <AlertTriangle size={15} /> You have unsaved changes.
        </div>
      )}

      {/* ── Presets Legend ── */}
      <div className="card" style={{ padding: 'var(--space-4)', marginBottom: 'var(--space-5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--space-3)', fontSize: 'var(--text-sm)', fontWeight: 600 }}>
          <Info size={14} color="var(--text-muted)" /> Permission Presets
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          {(Object.entries(PRESETS) as [Preset, (typeof PRESETS)[Preset]][]).map(([key, def]) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: def.color }} />
              <strong style={{ color: def.color }}>{def.label}</strong> — {def.permissions.length} features
            </div>
          ))}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, border: '1.5px dashed var(--border)' }} />
            <strong>Custom</strong> — individually configured
          </div>
        </div>
      </div>

      {/* ── Barber Cards ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {barbers.map(barber => {
          const perms = permissions[barber.id] ?? {};
          const enabled = countEnabled(barber.id);
          const total = FEATURES.length;
          const preset = detectPreset(perms);
          const isExpanded = expandedBarber === barber.id;
          const presetDef = preset !== 'custom' ? PRESETS[preset] : null;
          const statusColor =
            barber.barber_status?.status === 'serving' ? 'var(--success)' :
            barber.barber_status?.status === 'on_break' ? 'var(--warning)' : 'var(--text-muted)';

          return (
            <div key={barber.id} className="card" style={{ overflow: 'hidden' }}>

              {/* Collapsed header */}
              <div
                onClick={() => setExpandedBarber(isExpanded ? null : barber.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-5)', cursor: 'pointer', borderBottom: isExpanded ? '1px solid var(--border-light)' : 'none', userSelect: 'none' }}
              >
                <div className="avatar" style={{ width: 44, height: 44, fontSize: 'var(--text-base)', flexShrink: 0 }}>
                  {getInitials(barber.display_name)}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 700 }}>{barber.display_name}</span>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: statusColor, flexShrink: 0 }} />
                    <span style={{ fontSize: 'var(--text-xs)', color: statusColor, textTransform: 'capitalize' }}>
                      {barber.barber_status?.status?.replace('_', ' ')}
                    </span>
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                    {barber.specialties.join(' · ')} · {barber.years_experience} yrs exp
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0, marginRight: 8 }}>
                  <div style={{ marginBottom: 4 }}>
                    {presetDef ? (
                      <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.04em', color: presetDef.color, background: `${presetDef.color}20`, borderRadius: 99, padding: '2px 9px', border: `1px solid ${presetDef.color}50` }}>
                        {presetDef.label.toUpperCase()}
                      </span>
                    ) : (
                      <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.04em', color: 'var(--text-muted)', background: 'var(--bg-surface)', borderRadius: 99, padding: '2px 9px', border: '1px solid var(--border)' }}>
                        CUSTOM
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{enabled}/{total} enabled</div>
                </div>

                {/* Progress bar */}
                <div style={{ width: 56, flexShrink: 0 }}>
                  <div style={{ height: 4, borderRadius: 99, background: 'var(--bg-surface)', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 99,
                      width: `${Math.round((enabled / total) * 100)}%`,
                      background: enabled === total ? 'var(--success)' : enabled > total / 2 ? 'var(--primary-light)' : 'var(--warning)',
                      transition: 'width 0.3s ease',
                    }} />
                  </div>
                </div>

                {isExpanded ? <ChevronUp size={18} color="var(--text-muted)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
              </div>

              {/* Expanded body */}
              {isExpanded && (
                <div style={{ padding: 'var(--space-5)' }}>

                  {/* Quick presets */}
                  <div style={{ marginBottom: 'var(--space-5)' }}>
                    <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
                      Quick Presets
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                      {(Object.entries(PRESETS) as [Preset, (typeof PRESETS)[Preset]][]).map(([key, def]) => (
                        <button
                          key={key}
                          onClick={() => applyPreset(barber.id, key)}
                          style={{
                            padding: '5px 14px', borderRadius: 99, fontSize: 'var(--text-xs)', fontWeight: 600,
                            cursor: 'pointer', transition: 'all 0.15s',
                            border: `1.5px solid ${preset === key ? def.color : 'var(--border)'}`,
                            background: preset === key ? `${def.color}18` : 'transparent',
                            color: preset === key ? def.color : 'var(--text-secondary)',
                          }}
                        >
                          {def.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Feature toggles grouped by category */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: 'var(--space-6)' }}>
                    {Object.entries(groupedFeatures).map(([category, features]) => (
                      <div key={category}>
                        <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 'var(--space-3)', paddingBottom: 'var(--space-2)', borderBottom: '1px solid var(--border-light)' }}>
                          {category}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                          {features.map(feature => {
                            const isOn = perms[feature.key];
                            return (
                              <div
                                key={feature.key}
                                onClick={() => toggle(barber.id, feature.key)}
                                style={{
                                  display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                                  padding: 'var(--space-3)', borderRadius: 'var(--radius-md)',
                                  border: `1px solid ${isOn ? 'var(--border)' : 'var(--border-light)'}`,
                                  background: isOn ? 'var(--bg-surface)' : 'transparent',
                                  transition: 'all 0.15s', cursor: 'pointer',
                                }}
                              >
                                {/* Icon */}
                                <div style={{
                                  width: 28, height: 28, borderRadius: 'var(--radius-sm)', display: 'flex',
                                  alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                  background: isOn ? 'var(--primary-glow)' : 'var(--bg-base)',
                                  color: isOn ? 'var(--primary-light)' : 'var(--text-muted)',
                                  transition: 'all 0.15s',
                                }}>
                                  {feature.icon}
                                </div>

                                {/* Label + description */}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: isOn ? 'var(--text-primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                                    {feature.label}
                                    {feature.critical && (
                                      <span style={{ fontSize: 9, color: 'var(--danger)', fontWeight: 700, letterSpacing: '0.03em' }}>SENSITIVE</span>
                                    )}
                                  </div>
                                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1, lineHeight: 1.4 }}>
                                    {feature.description}
                                  </div>
                                </div>

                                {/* Animated toggle switch */}
                                <div style={{
                                  width: 38, height: 21, borderRadius: 99, flexShrink: 0,
                                  background: isOn ? 'var(--success)' : 'var(--bg-hover)',
                                  border: `1.5px solid ${isOn ? 'var(--success)' : 'var(--border)'}`,
                                  position: 'relative', transition: 'background 0.2s, border-color 0.2s',
                                }}>
                                  <span style={{
                                    position: 'absolute', top: 2,
                                    left: isOn ? 18 : 2,
                                    width: 15, height: 15, borderRadius: '50%',
                                    background: isOn ? '#fff' : 'var(--text-muted)',
                                    transition: 'left 0.2s, background 0.2s',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
                                  }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Footer row */}
                  <div style={{ marginTop: 'var(--space-5)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Lock size={11} /> Changes apply next time {barber.display_name} logs in.
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--danger)', fontSize: 'var(--text-xs)', display: 'flex', alignItems: 'center', gap: 4 }}
                        onClick={() => applyPreset(barber.id, 'readonly')}
                      >
                        <Lock size={12} /> Revoke All
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--success)', fontSize: 'var(--text-xs)', display: 'flex', alignItems: 'center', gap: 4 }}
                        onClick={() => applyPreset(barber.id, 'full')}
                      >
                        <Unlock size={12} /> Grant All
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Floating save bar ── */}
      {isDirty && (
        <div style={{
          position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-full)', boxShadow: 'var(--shadow-lg)',
          padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12,
          zIndex: 100,
        }}>
          <AlertTriangle size={14} color="var(--warning)" />
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
            Unsaved changes to access permissions
          </span>
          <button className="btn btn-ghost btn-sm" onClick={handleReset} style={{ fontSize: 'var(--text-xs)' }}>
            Discard
          </button>
          <button
            className="btn btn-primary btn-sm" onClick={handleSave}
            style={{ fontSize: 'var(--text-xs)', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Save size={13} /> Save Now
          </button>
        </div>
      )}
    </div>
  );
}
