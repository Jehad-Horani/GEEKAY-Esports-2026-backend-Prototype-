import React from 'react';
import { 
  Trophy, Medal, Layers, Clock, ExternalLink, Calendar, Globe, CheckCircle2, Award
} from 'lucide-react';
import { BRStage } from '../../types';
import { formatMatchDateTimeForVisitor } from '../utils/timezone';

interface BRTournamentViewProps {
  stages: BRStage[];
  event: any;
}

export const BRTournamentView: React.FC<BRTournamentViewProps> = ({ stages, event }) => {
  if (!stages || stages.length === 0) {
    return (
      <div className="bg-[#081B3A]/90 border border-slate-800 p-8 text-center text-slate-400 font-syncopate text-xs tracking-wider uppercase mb-14">
        Tournament stages are being finalized by tournament officials.
      </div>
    );
  }

  return (
    <section className="mb-14 sm:mb-20">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8 flex-wrap">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFC400] animate-pulse" />
          <h2 className="font-syncopate text-base sm:text-lg md:text-xl font-black text-white tracking-widest uppercase">
            TOURNAMENT STAGES &amp; RESULTS
          </h2>
        </div>
        <span className="font-syncopate text-[8px] sm:text-[9px] text-[#FFC400] font-black uppercase tracking-widest bg-[#FFC400]/10 px-3 py-1 border border-[#FFC400]/30">
          {stages.length} {stages.length === 1 ? 'STAGE' : 'STAGES'}
        </span>
      </div>

      {/* Stages List */}
      <div className="space-y-4 sm:space-y-5">
        {stages.map((stage: BRStage, idx: number) => {
          const stStatus = (stage.status || 'upcoming').toLowerCase();
          const isLive = stStatus === 'live';
          const isCompleted = stStatus === 'completed';

          // Fallback compatibility if legacy data stored date/time/link/standings in nested arrays
          const firstRound = Array.isArray(stage.rounds) && stage.rounds.length > 0 ? stage.rounds[0] : null;
          const gkStanding = Array.isArray(stage.standings)
            ? stage.standings.find(r => r.is_geekay || String(r.participant || '').toLowerCase().includes('geekay'))
            : null;

          const stageDate = stage.date || firstRound?.date || event.start_date || '';
          const stageTime = stage.time || firstRound?.time || event.time || '';
          const sourceTz = stage.timezone || firstRound?.timezone || event.timezone || 'Asia/Riyadh';
          const hasScheduleInfo = Boolean(stageDate || stageTime);
          const timeInfo = hasScheduleInfo
            ? formatMatchDateTimeForVisitor(stageDate, stageTime || '18:00', sourceTz)
            : null;

          const stageLink = stage.link || stage.stream_link || firstRound?.stream_link || '';
          const geekayPlace = stage.geekay_place !== undefined && stage.geekay_place !== ''
            ? String(stage.geekay_place)
            : (gkStanding?.placement !== undefined ? String(gkStanding.placement) : '');
          const geekayPoints = stage.geekay_points !== undefined && stage.geekay_points !== ''
            ? String(stage.geekay_points)
            : (gkStanding?.points !== undefined ? String(gkStanding.points) : '');

          const placeLower = geekayPlace.toLowerCase();
          const isFirst = placeLower === '1' || placeLower.startsWith('1st') || placeLower.includes('champ');
          const isSecond = placeLower === '2' || placeLower.startsWith('2nd');
          const isThird = placeLower === '3' || placeLower.startsWith('3rd');

          return (
            <div
              key={stage.id || idx}
              className={`bg-[#081B3A]/90 border transition-all duration-300 relative overflow-hidden shadow-lg ${
                isLive
                  ? 'border-red-500/70 shadow-[0_0_25px_rgba(239,68,68,0.12)]'
                  : isCompleted
                  ? 'border-slate-800 hover:border-[#FFC400]/50'
                  : 'border-slate-800 hover:border-[#FFC400]'
              }`}
            >
              {/* Top Accent Bar */}
              <div
                className={`absolute top-0 left-0 right-0 h-[2px] ${
                  isLive
                    ? 'bg-gradient-to-r from-red-600 via-[#FFC400] to-red-600'
                    : 'bg-gradient-to-r from-transparent via-[#FFC400]/40 to-transparent'
                }`}
              />

              {/* Header Bar: Stage Number, Status Badge, Day, Time & Timezone */}
              <div className="px-4 sm:px-6 py-3 border-b border-slate-800/80 bg-[#040E1E]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="bg-[#FFC400] text-black font-syncopate text-[8px] font-black px-2.5 py-0.5 tracking-wider uppercase flex items-center gap-1.5">
                    <Layers size={10} />
                    <span>STAGE {idx + 1}</span>
                  </span>

                  <span
                    className={`px-2.5 py-0.5 font-syncopate text-[8px] font-black uppercase tracking-wider ${
                      isLive
                        ? 'bg-red-600 text-white animate-pulse shadow-[0_0_10px_rgba(220,38,38,0.5)]'
                        : isCompleted
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1'
                        : 'bg-white/10 text-slate-300 border border-white/10'
                    }`}
                  >
                    {isLive ? '● LIVE NOW' : isCompleted ? (
                      <>
                        <CheckCircle2 size={10} />
                        <span>COMPLETED</span>
                      </>
                    ) : 'UPCOMING'}
                  </span>
                </div>

                {timeInfo && (
                  <div className="flex flex-wrap items-center gap-3 font-syncopate text-[8px] sm:text-[9px] tracking-wider text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={12} className="text-[#FFC400] shrink-0" />
                      <span>{timeInfo.formattedDate}</span>
                    </div>
                    {stageTime && (
                      <>
                        <div className="flex items-center gap-1.5 text-white font-bold">
                          <Clock size={12} className="text-[#FFC400] shrink-0" />
                          <span>{timeInfo.formattedTime}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[7px] sm:text-[8px] text-slate-400 bg-white/5 px-1.5 py-0.5 border border-white/5">
                          <Globe size={10} className="text-[#FFC400] shrink-0" />
                          <span>{timeInfo.timezoneLabel}</span>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Stage Main Content */}
              <div className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
                {/* Left: Stage Name */}
                <div className="min-w-0 flex-1">
                  <span className="font-syncopate text-[7px] sm:text-[8px] text-slate-400 font-bold uppercase tracking-widest block mb-1">
                    {event.game} // STAGE DESIGNATION
                  </span>
                  <h3 className="font-syncopate text-base sm:text-xl md:text-2xl font-black text-white uppercase tracking-tight break-words">
                    {stage.name || `Stage ${idx + 1}`}
                  </h3>
                </div>

                {/* Right: Completed Geekay Place & Points + Watch Link */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
                  {isCompleted && (geekayPlace || geekayPoints) && (
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      {geekayPlace && (
                        <div
                          className={`px-3.5 sm:px-4 py-2 border flex items-center gap-2 ${
                            isFirst
                              ? 'bg-[#FFC400]/15 border-[#FFC400] text-[#FFC400]'
                              : isSecond
                              ? 'bg-slate-300/10 border-slate-300/50 text-slate-200'
                              : isThird
                              ? 'bg-amber-600/15 border-amber-500/60 text-amber-400'
                              : 'bg-[#040E1E] border-[#FFC400]/40 text-[#FFC400]'
                          }`}
                        >
                          {isFirst ? (
                            <Trophy size={15} className="shrink-0" />
                          ) : isSecond || isThird ? (
                            <Medal size={15} className="shrink-0" />
                          ) : (
                            <Award size={15} className="shrink-0" />
                          )}
                          <div>
                            <span className="block font-syncopate text-[6px] sm:text-[7px] text-slate-400 uppercase tracking-widest">
                              GEEKAY PLACE
                            </span>
                            <span className="font-syncopate text-xs sm:text-sm font-black uppercase">
                              {geekayPlace}
                            </span>
                          </div>
                        </div>
                      )}

                      {geekayPoints && (
                        <div className="px-3.5 sm:px-4 py-2 bg-[#040E1E] border border-slate-700 text-white">
                          <span className="block font-syncopate text-[6px] sm:text-[7px] text-slate-400 uppercase tracking-widest">
                            GEEKAY POINTS
                          </span>
                          <span className="font-mono text-xs sm:text-sm font-black text-white">
                            {geekayPoints} PTS
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {stageLink && (
                    <a
                      href={stageLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`px-4 sm:px-5 py-3 font-syncopate text-[8px] sm:text-[9px] font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${
                        isLive
                          ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]'
                          : 'bg-[#FFC400] hover:bg-yellow-400 text-black shadow-[0_0_15px_rgba(255,196,0,0.2)]'
                      }`}
                    >
                      <span>{isLive ? 'WATCH LIVE' : isCompleted ? 'WATCH VOD / LINK' : 'WATCH STREAM'}</span>
                      <ExternalLink size={12} className="shrink-0" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default BRTournamentView;
