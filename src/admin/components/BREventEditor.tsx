import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  X, Calendar, Clock, Globe, Trophy, Plus, Trash2, ArrowUp, ArrowDown, 
  ExternalLink, Layers, Crosshair, Users, Coins, Star, Award
} from 'lucide-react';
import ArenaButton from '../../../components/ui/ArenaButton';
import ImageUploader from '../../components/ImageUploader';
import FormSection from './FormSection';
import FormRepeater from './FormRepeater';
import { TIMEZONE_OPTIONS, getDetectedBrowserTimezone, formatMatchDateTimeForVisitor } from '../../utils/timezone';
import { BRStage } from '../../../types';

interface BREventEditorProps {
  initialData: any;
  onSave: (eventData: any) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}

const BR_DEFAULT_GAMES = [
  'FORTNITE',
  'PUBG',
  'PUBG MOBILE',
  'APEX LEGENDS',
  'WARZONE',
  'FREE FIRE'
];

interface PodiumResultsState {
  placement: string;
  customPlacement: string;
  teamName: string;
  prizeCurrency: string;
  prizeAmount: string;
  winner?: string;
  runnerUp?: string;
  prizeMoney?: string;
  mvp?: string;
}

const normalizeLoadedStage = (
  s: any,
  idx: number,
  fallbackDate: string,
  fallbackTz: string
): BRStage => {
  const gkStanding = Array.isArray(s?.standings)
    ? s.standings.find(
        (row: any) =>
          row?.is_geekay ||
          String(row?.participant || '').toLowerCase().includes('geekay')
      )
    : null;
  const firstRound =
    Array.isArray(s?.rounds) && s.rounds.length > 0 ? s.rounds[0] : null;

  return {
    id: s?.id || `stage-${idx + 1}`,
    name: s?.name || `Stage ${idx + 1}`,
    status: (s?.status || 'upcoming') as 'upcoming' | 'live' | 'completed',
    order: s?.order || idx + 1,
    date: s?.date || firstRound?.date || fallbackDate || '',
    time: s?.time || firstRound?.time || '18:00',
    timezone: s?.timezone || firstRound?.timezone || fallbackTz,
    link: s?.link || s?.stream_link || firstRound?.stream_link || '',
    geekay_place:
      s?.geekay_place !== undefined && s?.geekay_place !== null
        ? String(s.geekay_place)
        : gkStanding?.placement !== undefined
        ? String(gkStanding.placement)
        : '',
    geekay_points:
      s?.geekay_points !== undefined && s?.geekay_points !== null
        ? s.geekay_points
        : gkStanding?.points !== undefined
        ? gkStanding.points
        : ''
  };
};

export const BREventEditor: React.FC<BREventEditorProps> = ({
  initialData,
  onSave,
  onCancel,
  saving
}) => {
  const detectedTz = getDetectedBrowserTimezone();

  // Event Details State
  const [formData, setFormData] = useState<any>({
    title: initialData?.title || '',
    game: initialData?.game || 'FORTNITE',
    banner: initialData?.banner || '',
    start_date: initialData?.start_date || new Date().toISOString().split('T')[0],
    end_date: initialData?.end_date || '',
    time: initialData?.time || '18:00',
    timezone: initialData?.timezone || detectedTz,
    region: initialData?.region || 'GLOBAL',
    organizer: initialData?.organizer || '',
    status: initialData?.status || 'upcoming',
    prize_pool: initialData?.prize_pool || '$500,000',
    total_teams: initialData?.total_teams !== undefined && initialData?.total_teams !== null ? String(initialData.total_teams) : '',
    description: initialData?.description || '',
    published: initialData?.published !== undefined ? Number(initialData.published) : 1,
    featured: Number(initialData?.featured) === 1 ? 1 : 0,
    event_type: 'battle_royale'
  });

  // Simplified Stages State
  const [stages, setStages] = useState<BRStage[]>(() => {
    const fallbackDate = initialData?.start_date || new Date().toISOString().split('T')[0];
    const fallbackTz = initialData?.timezone || detectedTz;

    if (initialData?.stages) {
      let parsed: any = initialData.stages;
      if (typeof initialData.stages === 'string') {
        try {
          parsed = JSON.parse(initialData.stages);
        } catch {
          parsed = null;
        }
      }
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((s, idx) => normalizeLoadedStage(s, idx, fallbackDate, fallbackTz));
      }
    }

    // Default clean starter stage
    return [
      {
        id: 'stage-1',
        name: 'Group Stage – Day 1',
        status: 'upcoming',
        order: 1,
        date: fallbackDate,
        time: initialData?.time || '18:00',
        timezone: fallbackTz,
        link: '',
        geekay_place: '',
        geekay_points: ''
      }
    ];
  });

  const [activeStageId, setActiveStageId] = useState<string>(stages[0]?.id || 'stage-1');

  // Final Placement & Prize Money State (identical to Regular Tournament)
  const [podiumResults, setPodiumResults] = useState<PodiumResultsState>(() => {
    const rawResults = initialData?.results;
    let parsed: any = {};
    if (typeof rawResults === 'string' && rawResults.trim()) {
      try {
        parsed = JSON.parse(rawResults);
      } catch {
        parsed = {};
      }
    } else if (typeof rawResults === 'object' && rawResults) {
      parsed = rawResults;
    }

    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && (parsed.placement || parsed.winner || parsed.customPlacement || parsed.prizeAmount || parsed.prizeMoney)) {
      return {
        placement: parsed.placement || (parsed.winner?.toLowerCase().includes('geekay') ? 'champions' : 'champions'),
        customPlacement: parsed.customPlacement || '',
        teamName: parsed.teamName || parsed.winner || 'Geekay Esports',
        prizeCurrency: parsed.prizeCurrency || '$',
        prizeAmount: parsed.prizeAmount || (parsed.prizeMoney ? String(parsed.prizeMoney).replace(/[^\d.,]/g, '') : ''),
        winner: parsed.winner || '',
        runnerUp: parsed.runnerUp || '',
        prizeMoney: parsed.prizeMoney || '',
        mvp: parsed.mvp || ''
      };
    }

    return {
      placement: '',
      customPlacement: '',
      teamName: 'Geekay Esports',
      prizeCurrency: '$',
      prizeAmount: ''
    };
  });

  // Media Assets (Optional)
  const [mediaList, setMediaList] = useState<any[]>(() => {
    try {
      const parsed = typeof initialData?.media === 'string' ? JSON.parse(initialData.media) : initialData?.media;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [socialList] = useState<any[]>(() => {
    try {
      const parsed = typeof initialData?.social === 'string' ? JSON.parse(initialData.social) : initialData?.social;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Stage Helpers
  const addStage = () => {
    const newOrder = stages.length + 1;
    const newStage: BRStage = {
      id: `stage-${Date.now()}`,
      name: `Stage ${newOrder}`,
      status: 'upcoming',
      order: newOrder,
      date: formData.start_date || new Date().toISOString().split('T')[0],
      time: formData.time || '18:00',
      timezone: formData.timezone || detectedTz,
      link: '',
      geekay_place: '',
      geekay_points: ''
    };
    setStages(prev => [...prev, newStage]);
    setActiveStageId(newStage.id);
  };

  const removeStage = (stageId: string) => {
    if (stages.length <= 1) {
      alert('A Battle Royale tournament requires at least one stage.');
      return;
    }
    const remaining = stages.filter(s => s.id !== stageId).map((s, idx) => ({ ...s, order: idx + 1 }));
    setStages(remaining);
    if (activeStageId === stageId) {
      setActiveStageId(remaining[0]?.id || '');
    }
  };

  const moveStage = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= stages.length) return;
    const reordered = [...stages];
    const temp = reordered[index];
    reordered[index] = reordered[targetIdx];
    reordered[targetIdx] = temp;
    reordered.forEach((s, idx) => {
      s.order = idx + 1;
    });
    setStages(reordered);
  };

  const updateStage = (stageId: string, patch: Partial<BRStage>) => {
    setStages(prev => prev.map(s => (s.id === stageId ? { ...s, ...patch } : s)));
  };

  const activeStage = stages.find(s => s.id === activeStageId) || stages[0];
  const activeStagePreview = activeStage
    ? formatMatchDateTimeForVisitor(
        activeStage.date || formData.start_date,
        activeStage.time || formData.time || '18:00',
        activeStage.timezone || formData.timezone || detectedTz
      )
    : null;

  // Save handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) {
      alert('Please enter tournament title.');
      return;
    }

    const cleanedStages: BRStage[] = stages.map((st, idx) => ({
      id: st.id || `stage-${idx + 1}`,
      name: st.name || `Stage ${idx + 1}`,
      status: st.status || 'upcoming',
      order: idx + 1,
      date: st.date || formData.start_date || '',
      time: st.time || '18:00',
      timezone: st.timezone || formData.timezone || detectedTz,
      link: st.link || '',
      geekay_place: st.status === 'completed' ? (st.geekay_place || '') : '',
      geekay_points: st.status === 'completed' ? (st.geekay_points !== undefined ? st.geekay_points : '') : ''
    }));

    const hasFinalPlacement = Boolean(
      podiumResults.placement ||
      podiumResults.prizeAmount ||
      podiumResults.customPlacement
    );

    const resultsPayload = hasFinalPlacement
      ? {
          ...podiumResults,
          placement: podiumResults.placement || (podiumResults.customPlacement ? 'custom' : 'champions'),
          prizeMoney: podiumResults.prizeAmount
            ? `${podiumResults.prizeCurrency || ''}${podiumResults.prizeAmount}`.trim()
            : podiumResults.prizeMoney || '',
          winner: podiumResults.placement === 'champions' ? (podiumResults.teamName || 'Geekay Esports') : (podiumResults.winner || ''),
          runnerUp: podiumResults.placement === 'second' ? (podiumResults.teamName || 'Geekay Esports') : (podiumResults.runnerUp || '')
        }
      : {};

    const payload = {
      ...initialData,
      ...formData,
      event_type: 'battle_royale',
      stages: JSON.stringify(cleanedStages),
      results: JSON.stringify(resultsPayload),
      media: JSON.stringify(mediaList),
      social: JSON.stringify(socialList)
    };

    await onSave(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-5xl bg-[#081B3A] border border-[#FFC400]/40 p-4 sm:p-8 relative my-auto shadow-[0_0_50px_rgba(255,196,0,0.15)] max-h-[92vh] flex flex-col"
      >
        {/* Top Cyber Accent Line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#FFC400] via-yellow-300 to-[#FFC400]" />
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-11 sm:h-11 bg-[#FFC400]/10 border border-[#FFC400]/40 flex items-center justify-center text-[#FFC400]">
              <Crosshair size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-[#FFC400] text-black font-syncopate text-[7px] sm:text-[8px] font-black px-2 py-0.5 tracking-wider uppercase">
                  BATTLE ROYALE SYSTEM
                </span>
                <span className="text-slate-400 font-syncopate text-[7px] sm:text-[8px] font-bold tracking-widest uppercase">
                  FORTNITE / PUBG / APEX
                </span>
              </div>
              <h2 className="font-syncopate text-base sm:text-xl font-black text-white uppercase tracking-tight mt-1">
                {formData.title || 'NEW BATTLE ROYALE EVENT'}
              </h2>
            </div>
          </div>
          
          <button 
            type="button" 
            onClick={onCancel}
            className="text-slate-400 hover:text-white p-2 hover:bg-white/5 transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto pr-1 sm:pr-2 space-y-6 sm:space-y-8 py-4 flex-grow">
          
          {/* SECTION 1: TOURNAMENT INFORMATION */}
          <FormSection title="1. BR TOURNAMENT INFORMATION" subtitle="Core championship metadata and classification">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
              
              {/* Event Name */}
              <div className="space-y-1.5 lg:col-span-8">
                <label className="font-syncopate text-[8px] text-[#FFC400] font-black uppercase tracking-widest">
                  Event Name *
                </label>
                <input 
                  type="text" 
                  value={formData.title} 
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. PUBG MOBILE GLOBAL CHAMPIONSHIP 2026" 
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                  required
                />
              </div>

              {/* Game Selector */}
              <div className="space-y-1.5 lg:col-span-4">
                <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest">
                  Game Title *
                </label>
                <select 
                  value={formData.game} 
                  onChange={e => setFormData({ ...formData, game: e.target.value })}
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                >
                  {BR_DEFAULT_GAMES.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                  <option value="CUSTOM">OTHER / CUSTOM</option>
                </select>
              </div>

              {/* Start Date */}
              <div className="space-y-1.5 lg:col-span-4">
                <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Calendar size={11} className="text-[#FFC400]" />
                  <span>Start Date</span>
                </label>
                <input 
                  type="date" 
                  value={formData.start_date || ''} 
                  onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                />
              </div>

              {/* End Date */}
              <div className="space-y-1.5 lg:col-span-4">
                <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Calendar size={11} className="text-[#FFC400]" />
                  <span>End Date</span>
                </label>
                <input 
                  type="date" 
                  value={formData.end_date || ''} 
                  onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                />
              </div>

              {/* Status */}
              <div className="space-y-1.5 lg:col-span-4">
                <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest">
                  Status
                </label>
                <select 
                  value={formData.status} 
                  onChange={e => setFormData({ ...formData, status: e.target.value })}
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                >
                  <option value="upcoming">UPCOMING</option>
                  <option value="live">LIVE</option>
                  <option value="completed">COMPLETED</option>
                </select>
              </div>

              {/* Region */}
              <div className="space-y-1.5 lg:col-span-3">
                <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Globe size={11} className="text-[#FFC400]" />
                  <span>Region</span>
                </label>
                <input 
                  type="text" 
                  value={formData.region} 
                  onChange={e => setFormData({ ...formData, region: e.target.value })}
                  placeholder="e.g. EMEA, MENA, GLOBAL" 
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                />
              </div>

              {/* Organizer */}
              <div className="space-y-1.5 lg:col-span-3">
                <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Users size={11} className="text-[#FFC400]" />
                  <span>Organizer</span>
                </label>
                <input 
                  type="text" 
                  value={formData.organizer} 
                  onChange={e => setFormData({ ...formData, organizer: e.target.value })}
                  placeholder="e.g. KRAFTON / ESL" 
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                />
              </div>

              {/* Total Prize Pool */}
              <div className="space-y-1.5 lg:col-span-3">
                <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Coins size={11} className="text-[#FFC400]" />
                  <span>Total Prize Pool</span>
                </label>
                <input 
                  type="text" 
                  value={formData.prize_pool} 
                  onChange={e => setFormData({ ...formData, prize_pool: e.target.value })}
                  placeholder="e.g. $1,000,000" 
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                />
              </div>

              {/* Total Teams / Contenders */}
              <div className="space-y-1.5 lg:col-span-3">
                <label className="font-syncopate text-[8px] text-[#FFC400] font-black uppercase tracking-widest flex items-center gap-1.5">
                  <Users size={11} className="text-[#FFC400]" />
                  <span>Total Teams</span>
                </label>
                <input 
                  type="text" 
                  value={formData.total_teams} 
                  onChange={e => setFormData({ ...formData, total_teams: e.target.value })}
                  placeholder="e.g. 20, 32, 64, 100" 
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                />
              </div>

              {/* Default Entry Timezone */}
              <div className="space-y-1.5 lg:col-span-12">
                <label className="font-syncopate text-[8px] text-[#FFC400] font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Clock size={11} className="text-[#FFC400]" />
                  <span>Admin Entry Timezone (Converted automatically to each visitor's local time)</span>
                </label>
                <select
                  value={formData.timezone || detectedTz}
                  onChange={e => setFormData({ ...formData, timezone: e.target.value })}
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                >
                  {!TIMEZONE_OPTIONS.some(o => o.value === (formData.timezone || detectedTz)) && (
                    <option value={formData.timezone || detectedTz}>
                      {formData.timezone || detectedTz} (Detected Local)
                    </option>
                  )}
                  {TIMEZONE_OPTIONS.map(tz => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Featured on Homepage toggle */}
              <div className="lg:col-span-12 pt-1">
                <label className="flex items-center gap-3 cursor-pointer p-3 bg-[#040E1E] border border-slate-800 hover:border-[#FFC400]/40 transition-colors">
                  <input 
                    type="checkbox" 
                    checked={Boolean(Number(formData.featured) === 1 || formData.featured === true || formData.featured === '1')}
                    onChange={e => setFormData({ ...formData, featured: e.target.checked ? 1 : 0 })}
                    className="w-4 h-4 text-[#FFC400] bg-slate-900 border-slate-700 rounded focus:ring-[#FFC400] accent-[#FFC400]"
                  />
                  <div>
                    <span className="font-syncopate text-[9px] font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Star size={12} className={formData.featured ? 'text-[#FFC400] fill-[#FFC400]' : 'text-slate-500'} />
                      FEATURED TOURNAMENT ON HOMEPAGE
                    </span>
                    <span className="font-inter text-[10px] text-slate-400">
                      Display this tournament prominently in the Featured Tournament showcase on the homepage.
                    </span>
                  </div>
                </label>
              </div>

              {/* Banner / Image */}
              <div className="space-y-1.5 lg:col-span-12">
                <ImageUploader
                  label="Tournament Banner Image"
                  value={formData.banner || ''}
                  onChange={(url: string) => setFormData({ ...formData, banner: url })}
                  aspectRatio="banner"
                />
              </div>

              {/* Event Description */}
              <div className="space-y-1.5 lg:col-span-12">
                <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest">
                  Event Description & Tactical Intel
                </label>
                <textarea 
                  rows={3} 
                  value={formData.description} 
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Official Battle Royale championship featuring top global squads competing across tournament stages..." 
                  className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-inter text-xs focus:outline-none focus:border-[#FFC400]"
                />
              </div>

            </div>
          </FormSection>

          {/* SECTION 2: SIMPLIFIED STAGES MANAGEMENT */}
          <FormSection 
            title="2. TOURNAMENT STAGES" 
            subtitle="Add stages with Day, Starting Time, Link, and Geekay's Place & Points when completed"
          >
            <div className="space-y-5">
              
              {/* Stages Tab Strip & Add Button */}
              <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2 overflow-x-auto py-1 max-w-full">
                  {stages.map((stage, idx) => {
                    const isActive = stage.id === activeStage?.id;
                    const stStatus = (stage.status || 'upcoming').toLowerCase();
                    return (
                      <div 
                        key={stage.id} 
                        className={`flex items-center border transition-all shrink-0 ${
                          isActive 
                            ? 'bg-[#FFC400] text-black border-[#FFC400] font-black' 
                            : 'bg-[#040E1E] text-slate-300 border-slate-800 hover:border-slate-700 font-bold'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveStageId(stage.id)}
                          className="px-3.5 py-2 font-syncopate text-[9px] uppercase tracking-wider flex items-center gap-2"
                        >
                          <Layers size={11} />
                          <span>{stage.name || `Stage ${idx + 1}`}</span>
                          <span className={`text-[7px] px-1.5 py-0.5 rounded font-mono ${
                            isActive
                              ? 'bg-black text-[#FFC400]'
                              : stStatus === 'live'
                              ? 'bg-red-500/20 text-red-400'
                              : stStatus === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-white/10 text-slate-400'
                          }`}>
                            {stStatus.toUpperCase()}
                          </span>
                        </button>

                        {/* Reorder Buttons */}
                        <div className="flex items-center border-l border-current/20 pr-1">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); moveStage(idx, 'up'); }}
                            disabled={idx === 0}
                            title="Move Stage Earlier"
                            className="p-1 hover:opacity-100 disabled:opacity-20 transition-opacity"
                          >
                            <ArrowUp size={11} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); moveStage(idx, 'down'); }}
                            disabled={idx === stages.length - 1}
                            title="Move Stage Later"
                            className="p-1 hover:opacity-100 disabled:opacity-20 transition-opacity"
                          >
                            <ArrowDown size={11} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <ArenaButton 
                  type="button" 
                  variant="outline" 
                  onClick={addStage}
                  className="h-9 text-[9px] border-[#FFC400]/40 text-[#FFC400] hover:bg-[#FFC400]/10 shrink-0"
                >
                  <Plus size={14} className="mr-1.5" /> ADD STAGE
                </ArenaButton>
              </div>

              {/* Active Stage Config Card */}
              {activeStage && (
                <div className="bg-[#040E1E] border border-slate-800 p-4 sm:p-6 space-y-5">
                  
                  {/* Row 1: Stage Name, Status & Delete */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-end">
                    <div className="sm:col-span-7 space-y-1.5">
                      <label className="font-syncopate text-[8px] text-[#FFC400] font-black uppercase tracking-widest">
                        Stage Name *
                      </label>
                      <input 
                        type="text" 
                        value={activeStage.name} 
                        onChange={e => updateStage(activeStage.id, { name: e.target.value })}
                        placeholder="e.g. Group Stage – Day 1, Semifinals, Grand Finals" 
                        className="w-full bg-[#081B3A] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                      />
                    </div>

                    <div className="sm:col-span-4 space-y-1.5">
                      <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest">
                        Stage Status
                      </label>
                      <select 
                        value={activeStage.status || 'upcoming'} 
                        onChange={e => updateStage(activeStage.id, { status: e.target.value as any })}
                        className="w-full bg-[#081B3A] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                      >
                        <option value="upcoming">UPCOMING</option>
                        <option value="live">LIVE</option>
                        <option value="completed">COMPLETED</option>
                      </select>
                    </div>

                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeStage(activeStage.id)}
                        className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-colors"
                        title="Delete this Stage"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Row 2: Day (Date), Starting Time & Timezone */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
                    <div className="sm:col-span-4 space-y-1.5">
                      <label className="font-syncopate text-[8px] text-[#FFC400] font-black uppercase tracking-widest flex items-center gap-1.5">
                        <Calendar size={11} className="text-[#FFC400]" />
                        <span>Stage Day / Date</span>
                      </label>
                      <input 
                        type="date" 
                        value={activeStage.date || ''} 
                        onChange={e => updateStage(activeStage.id, { date: e.target.value })}
                        className="w-full bg-[#081B3A] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                      />
                    </div>

                    <div className="sm:col-span-4 space-y-1.5">
                      <label className="font-syncopate text-[8px] text-[#FFC400] font-black uppercase tracking-widest flex items-center gap-1.5">
                        <Clock size={11} className="text-[#FFC400]" />
                        <span>Starting Time</span>
                      </label>
                      <input 
                        type="time" 
                        value={activeStage.time || '18:00'} 
                        onChange={e => updateStage(activeStage.id, { time: e.target.value })}
                        className="w-full bg-[#081B3A] border border-slate-800 p-3 text-white font-mono text-xs focus:outline-none focus:border-[#FFC400]"
                      />
                    </div>

                    <div className="sm:col-span-4 space-y-1.5">
                      <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                        <Globe size={11} className="text-[#FFC400]" />
                        <span>Stage Timezone</span>
                      </label>
                      <select 
                        value={activeStage.timezone || formData.timezone || detectedTz} 
                        onChange={e => updateStage(activeStage.id, { timezone: e.target.value })}
                        className="w-full bg-[#081B3A] border border-slate-800 p-3 text-white font-syncopate text-[11px] focus:outline-none focus:border-[#FFC400]"
                      >
                        {!TIMEZONE_OPTIONS.some(o => o.value === (activeStage.timezone || formData.timezone || detectedTz)) && (
                          <option value={activeStage.timezone || formData.timezone || detectedTz}>
                            {activeStage.timezone || formData.timezone || detectedTz}
                          </option>
                        )}
                        {TIMEZONE_OPTIONS.map(tz => (
                          <option key={tz.value} value={tz.value}>
                            {tz.city} ({tz.shortCode})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Visitor Local Time Preview */}
                  {activeStagePreview && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] text-slate-400 bg-[#020A16] px-3 py-2 border border-slate-800/80 font-mono">
                      <span className="flex items-center gap-1.5">
                        <Globe size={11} className="text-[#FFC400]" />
                        <span>Input Timezone: <strong className="text-white">{activeStage.timezone || formData.timezone || detectedTz}</strong></span>
                      </span>
                      <span className="text-emerald-400 font-bold">
                        Visitor Local Preview: {activeStagePreview.formattedDate} @ {activeStagePreview.formattedTime} ({activeStagePreview.timezoneLabel})
                      </span>
                    </div>
                  )}

                  {/* Row 3: Stream / Event Link */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="font-syncopate text-[8px] text-[#FFC400] font-black uppercase tracking-widest flex items-center gap-1.5">
                        <ExternalLink size={11} />
                        <span>Stage Stream / Info Link (Optional)</span>
                      </label>
                      {activeStage.link && (
                        <button
                          type="button"
                          onClick={() => updateStage(activeStage.id, { link: '' })}
                          className="text-[7px] text-red-400 hover:text-red-300 font-syncopate uppercase tracking-widest"
                        >
                          ✕ CLEAR LINK
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="url" 
                        value={activeStage.link || ''} 
                        onChange={e => updateStage(activeStage.id, { link: e.target.value })}
                        placeholder="https://twitch.tv/... or https://youtube.com/... or Liquipedia link" 
                        className="w-full bg-[#081B3A] border border-slate-800 p-3 text-white font-mono text-xs focus:outline-none focus:border-[#FFC400]"
                      />
                      {activeStage.link && (
                        <a
                          href={activeStage.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 bg-white/5 border border-slate-800 hover:border-[#FFC400]/40 text-[#FFC400] hover:bg-[#FFC400]/10 flex items-center justify-center transition-colors shrink-0"
                          title="Test Link in New Tab"
                        >
                          <ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Row 4: Completed Stage Geekay Results */}
                  {activeStage.status === 'completed' ? (
                    <div className="p-4 bg-[#081B3A]/80 border border-[#FFC400]/40 space-y-3">
                      <div className="flex items-center gap-2">
                        <Award size={14} className="text-[#FFC400]" />
                        <h4 className="font-syncopate text-[10px] font-black text-[#FFC400] uppercase tracking-wider">
                          COMPLETED STAGE RESULT — GEEKAY PERFORMANCE
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="font-syncopate text-[8px] text-white font-bold uppercase tracking-widest">
                            Geekay&apos;s Place *
                          </label>
                          <input 
                            type="text" 
                            value={activeStage.geekay_place || ''} 
                            onChange={e => updateStage(activeStage.id, { geekay_place: e.target.value })}
                            placeholder="e.g. 1st, 3rd, 5th, Qualified" 
                            className="w-full bg-[#040E1E] border border-slate-800 p-3 text-[#FFC400] font-syncopate text-xs font-black focus:outline-none focus:border-[#FFC400]"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-syncopate text-[8px] text-white font-bold uppercase tracking-widest">
                            Geekay&apos;s Points
                          </label>
                          <input 
                            type="text" 
                            value={activeStage.geekay_points !== undefined ? activeStage.geekay_points : ''} 
                            onChange={e => updateStage(activeStage.id, { geekay_points: e.target.value })}
                            placeholder="e.g. 64" 
                            className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-mono text-xs font-bold focus:outline-none focus:border-[#FFC400]"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-[#081B3A]/40 border border-slate-800/80 text-slate-400 font-inter text-[11px] flex items-center justify-between">
                      <span>
                        {activeStage.status === 'live'
                          ? '● LIVE stage displays Stage Name, Day, Starting Time, and Watch Link.'
                          : 'UPCOMING stage displays Stage Name, Day, Starting Time, and Watch Link. Switch status to COMPLETED when finished to enter Geekay’s Place & Points.'}
                      </span>
                    </div>
                  )}

                </div>
              )}

              {/* Quick Overview of All Stages */}
              {stages.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest block">
                    STAGES TIMELINE SUMMARY ({stages.length})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {stages.map((st, idx) => (
                      <button
                        type="button"
                        key={st.id}
                        onClick={() => setActiveStageId(st.id)}
                        className={`text-left p-3 border transition-all flex items-center justify-between gap-3 ${
                          st.id === activeStage?.id
                            ? 'bg-[#FFC400]/10 border-[#FFC400]'
                            : 'bg-[#040E1E]/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-mono text-[9px] text-slate-400">#{idx + 1}</span>
                            <span className={`font-syncopate text-[7px] font-black px-1.5 py-0.5 uppercase ${
                              st.status === 'live'
                                ? 'bg-red-500 text-white'
                                : st.status === 'completed'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-white/10 text-slate-300'
                            }`}>
                              {st.status || 'upcoming'}
                            </span>
                            {st.date && (
                              <span className="font-mono text-[9px] text-slate-400">
                                {st.date} {st.time ? `@ ${st.time}` : ''}
                              </span>
                            )}
                          </div>
                          <div className="font-syncopate text-[10px] font-black text-white uppercase truncate">
                            {st.name}
                          </div>
                        </div>

                        {st.status === 'completed' && (st.geekay_place || st.geekay_points !== '') && (
                          <div className="text-right shrink-0">
                            {st.geekay_place && (
                              <span className="font-syncopate text-[10px] font-black text-[#FFC400] block">
                                {st.geekay_place}
                              </span>
                            )}
                            {st.geekay_points !== undefined && st.geekay_points !== '' && (
                              <span className="font-mono text-[9px] text-slate-300">
                                {st.geekay_points} PTS
                              </span>
                            )}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </FormSection>

          {/* SECTION 3: FINAL PLACEMENT (SAME AS REGULAR TOURNAMENT) */}
          <FormSection title="3. FINAL PLACEMENT" subtitle="Overall tournament placement and prize money earned">
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-6">
                {/* 1. Placement Dropdown */}
                <div className="space-y-2 lg:col-span-4">
                  <label className="font-syncopate text-[8px] text-[#FFC400] font-black uppercase tracking-widest flex items-center gap-1.5">
                    <Trophy size={11} className="text-[#FFC400]" />
                    <span>Placement</span>
                  </label>
                  <select
                    value={podiumResults.placement || ''}
                    onChange={e => setPodiumResults({ ...podiumResults, placement: e.target.value })}
                    className="w-full bg-[#040E1E] border border-slate-800 p-3.5 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                  >
                    <option value="">-- Not Finalized Yet --</option>
                    <option value="champions">🏆 Champions (Trophy Icon)</option>
                    <option value="second">🥈 Second place (Silver Medal)</option>
                    <option value="third">🥉 Third place (Bronze Medal)</option>
                    <option value="custom">✍️ Custom (4th place, Top 8, Top 12... - No Icon)</option>
                  </select>
                </div>

                {/* Custom Placement Text Field */}
                {podiumResults.placement === 'custom' ? (
                  <div className="space-y-2 lg:col-span-4">
                    <label className="font-syncopate text-[8px] text-[#FFC400] font-bold uppercase tracking-widest">
                      Custom Place Text
                    </label>
                    <input
                      type="text"
                      value={podiumResults.customPlacement || ''}
                      onChange={e => setPodiumResults({ ...podiumResults, customPlacement: e.target.value })}
                      placeholder="e.g. 4th Place, Top 8, Top 12..."
                      className="w-full bg-[#040E1E] border border-slate-800 p-3.5 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                    />
                  </div>
                ) : (
                  <div className="space-y-2 lg:col-span-4">
                    <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest">
                      Team Name
                    </label>
                    <input
                      type="text"
                      value={podiumResults.teamName || 'Geekay Esports'}
                      onChange={e => setPodiumResults({ ...podiumResults, teamName: e.target.value })}
                      placeholder="e.g. Geekay Esports"
                      className="w-full bg-[#040E1E] border border-slate-800 p-3.5 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                    />
                  </div>
                )}

                {/* Team Name if Custom */}
                {podiumResults.placement === 'custom' && (
                  <div className="space-y-2 lg:col-span-4">
                    <label className="font-syncopate text-[8px] text-slate-400 font-bold uppercase tracking-widest">
                      Team Name
                    </label>
                    <input
                      type="text"
                      value={podiumResults.teamName || 'Geekay Esports'}
                      onChange={e => setPodiumResults({ ...podiumResults, teamName: e.target.value })}
                      placeholder="e.g. Geekay Esports"
                      className="w-full bg-[#040E1E] border border-slate-800 p-3.5 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                    />
                  </div>
                )}
              </div>

              {/* 2. Prize Money Earned */}
              <div className="p-4 sm:p-5 bg-[#040E1E] border border-slate-800/80">
                <span className="font-syncopate text-[8px] text-[#FFC400] font-black uppercase tracking-widest block mb-3 flex items-center gap-1.5">
                  <Coins size={12} className="text-[#FFC400]" />
                  <span>Prize Money Earned</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-center">
                  {/* Currency Input / Selection */}
                  <div className="sm:col-span-4 space-y-1.5">
                    <label className="font-syncopate text-[7px] text-slate-400 font-bold uppercase tracking-wider">
                      Currency
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={['€', '$', '£', 'SAR', 'AED', 'USD'].includes(podiumResults.prizeCurrency || '') ? podiumResults.prizeCurrency : 'custom'}
                        onChange={e => {
                          if (e.target.value !== 'custom') {
                            setPodiumResults({ ...podiumResults, prizeCurrency: e.target.value });
                          }
                        }}
                        className="bg-[#081B3A] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400] shrink-0"
                      >
                        <option value="$">$ (USD)</option>
                        <option value="€">€ (EUR)</option>
                        <option value="SAR">SAR</option>
                        <option value="AED">AED</option>
                        <option value="£">£ (GBP)</option>
                        <option value="custom">Other</option>
                      </select>
                      <input
                        type="text"
                        value={podiumResults.prizeCurrency || ''}
                        onChange={e => setPodiumResults({ ...podiumResults, prizeCurrency: e.target.value })}
                        placeholder="e.g. $ or €"
                        className="w-full bg-[#081B3A] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                      />
                    </div>
                  </div>

                  {/* Prize Amount */}
                  <div className="sm:col-span-5 space-y-1.5">
                    <label className="font-syncopate text-[7px] text-slate-400 font-bold uppercase tracking-wider">
                      Amount Earned
                    </label>
                    <input
                      type="text"
                      value={podiumResults.prizeAmount || ''}
                      onChange={e => setPodiumResults({ ...podiumResults, prizeAmount: e.target.value })}
                      placeholder="e.g. 50,000 or 100,000"
                      className="w-full bg-[#081B3A] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                    />
                  </div>

                  {/* Live Preview Display */}
                  <div className="sm:col-span-3 bg-[#020A16] border border-slate-800 p-3 text-center">
                    <span className="font-syncopate text-[7px] text-slate-500 uppercase block mb-1">Prize Display</span>
                    <span className="font-syncopate text-sm font-black text-[#FFC400] block truncate">
                      {podiumResults.prizeAmount ? `${podiumResults.prizeCurrency || ''}${podiumResults.prizeAmount}` : 'No prize entered'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </FormSection>

          {/* SECTION 4: MEDIA FILES (OPTIONAL) */}
          <FormSection title="4. MEDIA & HIGHLIGHTS" subtitle="Official photography and highlight reels">
            <FormRepeater
              title="Media Assets"
              items={mediaList}
              onItemsChange={setMediaList}
              createDefaultItem={() => ({ type: 'photo', url: '' })}
              itemTitle={(item) => item.type?.toUpperCase() || 'MEDIA'}
              renderItemFields={(item, idx, onChange) => (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="font-syncopate text-[8px] text-slate-500 font-bold uppercase tracking-widest">Type</label>
                    <select 
                      value={item.type || 'photo'}
                      onChange={e => onChange({ ...item, type: e.target.value })}
                      className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-syncopate text-xs focus:outline-none focus:border-[#FFC400]"
                    >
                      <option value="photo">PHOTO</option>
                      <option value="video">VIDEO STREAM</option>
                    </select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    {item.type === 'video' ? (
                      <input 
                        type="text" 
                        value={item.url || ''} 
                        onChange={e => onChange({ ...item, url: e.target.value })}
                        placeholder="https://..." 
                        className="w-full bg-[#040E1E] border border-slate-800 p-3 text-white font-mono text-xs focus:outline-none focus:border-[#FFC400]"
                      />
                    ) : (
                      <ImageUploader
                        label="Photo File"
                        value={item.url || ''}
                        onChange={(url: string) => onChange({ ...item, url })}
                        aspectRatio="banner"
                      />
                    )}
                  </div>
                </div>
              )}
            />
          </FormSection>

          {/* PUBLISHED TOGGLE & ACTIONS */}
          <div className="flex items-center gap-8 pt-4 border-t border-white/5">
            <label className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={formData.published === 1}
                onChange={e => setFormData({ ...formData, published: e.target.checked ? 1 : 0 })}
                className="w-5 h-5 bg-[#040E1E] border-slate-800 rounded-none checked:bg-[#FFC400] transition-colors"
              />
              <span className="font-syncopate text-[10px] font-bold text-white uppercase tracking-widest group-hover:text-[#FFC400]">
                Published to Website
              </span>
            </label>
          </div>

          <div className="pt-6 border-t border-white/5 flex justify-end gap-4">
            <button 
              type="button" 
              onClick={onCancel} 
              className="px-8 py-4 font-syncopate text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <ArenaButton type="submit" disabled={saving}>
              {saving ? 'SAVING BATTLE ROYALE EVENT...' : 'SAVE_BR_EVENT'}
            </ArenaButton>
          </div>

        </form>
      </motion.div>
    </div>
  );
};

export default BREventEditor;
