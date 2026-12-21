import React from 'react';
import { Orientation, ProjectId, SceneMotif, ShotCategory } from '../types/hub';
import { PROJECT_MAP } from '../data/projects';

interface CompositionFrameProps {
  projectId: ProjectId;
  motif: SceneMotif;
  orientation: Orientation;
  shotCategory?: ShotCategory;
  order: number;
  variant: number;
  className?: string;
  compact?: boolean;
}

/** Deterministic subtle variation helper so cards in the same motif feel distinct */
function shift(variant: number, mod: number, offset = 0): number {
  return ((variant * 29 + 7) % mod) - offset;
}

function renderMotifArt(
  motif: SceneMotif,
  accent: string,
  ink: string,
  soft: string,
  v: number,
  category?: ShotCategory
) {
  const dx = shift(v, 36, 18);
  const flip = v % 2 === 0 ? -1 : 1;
  const isCloseup = category === 'Detail';
  const scale = isCloseup ? 1.16 : v % 3 === 0 ? 0.94 : 1;
  const tx = 200 - 200 * scale;
  const ty = 130 - 130 * scale;

  const content = (() => {
    switch (motif) {
    case 'village_overview':
      return (
        <g>
          <path d="M0 172 Q95 152 190 168 T400 162 L400 260 L0 260 Z" fill={soft} />
          <path d={`M${80 + dx} 170 L${205 + dx} 260 L${155 + dx} 260 L${68 + dx} 170 Z`} fill="#E4DDD2" />
          {/* Stilt house */}
          <g transform={`translate(${110 + dx}, 118)`}>
            <polygon points="0,28 52,2 104,28" fill={accent} opacity="0.88" />
            <rect x="12" y="28" width="80" height="36" rx="2" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
            <line x1="20" y1="64" x2="20" y2="86" stroke={ink} strokeWidth="2.5" />
            <line x1="84" y1="64" x2="84" y2="86" stroke={ink} strokeWidth="2.5" />
            <rect x="42" y="40" width="18" height="24" fill={soft} stroke={ink} strokeWidth="1.5" />
          </g>
          {/* Palms */}
          <g transform={`translate(${295 - dx}, 92)`} stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round">
            <path d="M0 95 Q-8 45 2 0" />
            <path d="M2 0 Q-28 -12 -40 12" />
            <path d="M2 0 Q28 -16 42 8" />
            <path d="M2 0 Q-20 -26 6 -28" />
            <path d="M2 0 Q20 -24 30 -18" />
          </g>
          <circle cx={60 + dx} cy={70} r={16} fill="#F4DFB4" opacity="0.7" />
        </g>
      );

    case 'water_source':
      return v % 2 === 1 ? (
        <g>
          {/* Unoccupied baseline pond/well source */}
          <path d="M0 156 Q120 138 240 152 T400 148 L400 260 L0 260 Z" fill={soft} />
          <ellipse cx={200 + dx / 2} cy={190} rx="138" ry="38" fill={accent} opacity="0.24" stroke={accent} strokeWidth="2" />
          <ellipse cx={196 + dx / 2} cy={190} rx="92" ry="20" fill={accent} opacity="0.18" />
          <path d="M72 188 Q64 150 82 128" stroke={accent} strokeWidth="2.5" fill="none" />
          <path d="M88 188 Q96 154 84 134" stroke={accent} strokeWidth="2" fill="none" />
          <path d="M322 186 Q332 150 316 128" stroke={accent} strokeWidth="2.5" fill="none" />
          <circle cx="318" cy="74" r="14" fill="#F4DFB4" opacity="0.8" />
        </g>
      ) : (
        <g>
          {/* Family member carrying bucket from source */}
          <path d="M0 174 Q140 156 280 172 L400 166 L400 260 L0 260 Z" fill={soft} />
          <ellipse cx={260 + dx / 3} cy={204} rx="88" ry="22" fill={accent} opacity="0.22" stroke={accent} strokeWidth="1.8" />
          <g transform={`translate(${136 + dx / 3}, 96)`}>
            <circle cx="0" cy="0" r="15" fill={ink} opacity="0.86" />
            <path d="M-20 48 Q-18 18 0 18 Q18 18 20 48 L15 92 L-15 92 Z" fill={accent} opacity="0.85" />
            <line x1="16" y1="34" x2="48" y2="54" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="36,56 64,56 60,86 40,86" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          </g>
          <g transform={`translate(${224 + dx / 3}, 116)`}>
            <circle cx="0" cy="0" r="12" fill={ink} opacity="0.72" />
            <path d="M-15 40 Q-13 15 0 15 Q13 15 15 40 L12 72 L-12 72 Z" fill="#FFFFFF" stroke={ink} strokeWidth="1.8" />
          </g>
        </g>
      );

    case 'water_pump':
      return (
        <g>
          <path d="M0 198 L400 198 L400 260 L0 260 Z" fill={soft} />
          {/* Concrete apron */}
          <polygon points="90,206 310,206 340,236 60,236" fill="#E9E7E1" stroke={ink} strokeWidth="1.8" />
          {/* Afridev hand pump */}
          <g transform={`translate(${198 + dx / 2}, 96)`}>
            <rect x="-12" y="28" width="24" height="84" fill="#FFFFFF" stroke={ink} strokeWidth="2.4" />
            <rect x="-18" y="16" width="36" height="22" rx="2" fill={accent} opacity="0.9" stroke={ink} strokeWidth="2" />
            {/* Spout & clear stream */}
            <path d="M12 44 L42 44" stroke={ink} strokeWidth="5" strokeLinecap="round" />
            <path d="M40 46 Q46 72 44 96" stroke={accent} strokeWidth="4" strokeDasharray="6 3" opacity="0.85" />
            {/* Pump handle */}
            <line x1="-14" y1="26" x2="-66" y2="54" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
            {/* Bucket */}
            <polygon points="28,88 60,88 55,118 33,118" fill={accent} opacity="0.28" stroke={ink} strokeWidth="2" />
          </g>
          {/* Person */}
          <g transform={`translate(${126 + dx / 2}, 102)`}>
            <circle cx="0" cy="0" r="15" fill={ink} opacity="0.84" />
            <path d="M-20 46 Q-18 18 0 18 Q18 18 20 46 L16 106 L-16 106 Z" fill={ink} opacity="0.16" stroke={ink} strokeWidth="2" />
          </g>
        </g>
      );

    case 'drilling_rig':
      return (
        <g>
          <line x1="0" y1="214" x2="400" y2="214" stroke={ink} strokeWidth="1.5" opacity="0.3" />
          {/* Tall derrick tower */}
          <g transform={`translate(${198 + dx / 2}, 32)`}>
            <polygon points="-24,182 24,182 8,0 -8,0" fill="none" stroke={ink} strokeWidth="2.8" />
            <line x1="-18" y1="130" x2="18" y2="130" stroke={ink} strokeWidth="2" />
            <line x1="-14" y1="84" x2="14" y2="84" stroke={ink} strokeWidth="2" />
            <line x1="-11" y1="42" x2="11" y2="42" stroke={ink} strokeWidth="2" />
            <line x1="0" y1="0" x2="0" y2="188" stroke={accent} strokeWidth="4.5" />
            <rect x="-36" y="158" width="72" height="24" rx="2" fill={accent} opacity="0.25" stroke={accent} strokeWidth="2" />
          </g>
          {/* Workers */}
          <g transform={`translate(${128 - dx / 2}, 136)`}>
            <circle cx="0" cy="0" r="12" fill={ink} opacity="0.8" />
            <path d="M-12 16 L12 16 L16 74 L-16 74 Z" fill={accent} opacity="0.7" />
          </g>
          <g transform={`translate(${274 + dx / 2}, 140)`}>
            <circle cx="0" cy="0" r="12" fill={ink} opacity="0.8" />
            <path d="M-12 16 L12 16 L15 70 L-15 70 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          </g>
        </g>
      );

    case 'hands_sample':
      return (
        <g>
          <rect x="64" y="138" width="272" height="62" rx="10" fill={soft} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${110 + i * 58 + dx / 3}, 102)`}>
              <rect x="0" y="0" width="34" height="72" rx="10" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
              <rect
                x="4"
                y={22 + (i % 2) * 10}
                width="26"
                height={46 - (i % 2) * 10}
                rx="6"
                fill={accent}
                opacity={0.22 + i * 0.16}
              />
            </g>
          ))}
          <circle cx={200 + dx} cy={70} r="10" fill={accent} opacity="0.45" />
        </g>
      );

    case 'survey_tripod':
      return (
        <g>
          <path d="M0 198 Q180 180 400 196 L400 260 L0 260 Z" fill={soft} />
          <g transform={`translate(${210 + dx}, 90)`}>
            <rect x="-18" y="0" width="36" height="22" rx="4" fill={accent} stroke={ink} strokeWidth="2" />
            <line x1="-8" y1="22" x2="-34" y2="112" stroke={ink} strokeWidth="2.8" />
            <line x1="0" y1="22" x2="0" y2="114" stroke={ink} strokeWidth="2.4" />
            <line x1="8" y1="22" x2="34" y2="112" stroke={ink} strokeWidth="2.8" />
            <circle cx="0" cy="112" r="5" fill={accent} />
          </g>
          <g transform={`translate(${132 - dx / 2}, 106)`}>
            <circle cx="0" cy="0" r="13" fill={ink} opacity="0.82" />
            <path d="M-15 18 L15 18 L18 92 L-18 92 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          </g>
        </g>
      );

    case 'hygiene_demo':
      return (
        <g>
          <rect x="86" y="156" width="228" height="44" rx="6" fill={soft} stroke={ink} strokeWidth="1.5" />
          {/* Basin & droplets */}
          <path d={`M${150 + dx / 2} 142 Q${200 + dx / 2} 184 ${250 + dx / 2} 142 Z`} fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
          <circle cx={194 + dx / 2} cy={112} r="9" fill={accent} opacity="0.3" />
          <circle cx={214 + dx / 2} cy={100} r="6" fill={accent} opacity="0.4" />
          <circle cx={180 + dx / 2} cy={96} r="5" fill={accent} opacity="0.5" />
          {/* Hands silhouette */}
          <path d="M168 124 Q194 114 204 134" stroke={ink} strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.7" />
          <path d="M232 124 Q208 114 198 134" stroke={accent} strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.8" />
        </g>
      );

    case 'interview_pair':
      return (
        <g transform={`scale(${flip}, 1) translate(${flip === -1 ? -400 : 0}, 0)`}>
          <line x1="56" y1="204" x2="344" y2="204" stroke={ink} strokeWidth="1.8" opacity="0.3" />
          {/* Eye-level guide line */}
          <line x1="40" y1="108" x2="360" y2="108" stroke={accent} strokeWidth="1" strokeDasharray="4 4" opacity="0.55" />
          {/* Person A */}
          <g transform={`translate(${140 + dx / 2}, 108)`}>
            <circle cx="0" cy="0" r="18" fill={accent} opacity="0.85" />
            <path d="M-24 44 Q-20 22 0 22 Q20 22 24 44 L22 96 L-22 96 Z" fill={soft} stroke={ink} strokeWidth="2" />
          </g>
          {/* Person B */}
          <g transform={`translate(${262 - dx / 2}, 108)`}>
            <circle cx="0" cy="0" r="18" fill={ink} opacity="0.82" />
            <path d="M-24 44 Q-20 22 0 22 Q20 22 24 44 L22 96 L-22 96 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          </g>
          {/* Shared notebook */}
          <rect x="184" y="160" width="34" height="22" rx="2" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
        </g>
      );

    case 'leader_meeting':
    case 'conference_hall':
      return (
        <g>
          {/* Table */}
          <polygon points="82,162 318,162 344,198 56,198" fill={soft} stroke={ink} strokeWidth="2" />
          {/* Attendees around */}
          {[116, 172, 228, 284].map((x, idx) => (
            <g key={x} transform={`translate(${x + dx / 4}, ${idx % 2 === 0 ? 116 : 122})`}>
              <circle cx="0" cy="0" r="14" fill={idx === 1 ? accent : ink} opacity="0.82" />
              <path d="M-18 46 Q-16 18 0 18 Q16 18 18 46 Z" fill={idx % 2 === 0 ? '#FFFFFF' : soft} stroke={ink} strokeWidth="1.8" />
            </g>
          ))}
          <rect x="176" y="170" width="48" height="16" rx="2" fill="#FFFFFF" stroke={accent} strokeWidth="1.8" />
        </g>
      );

    case 'school_exterior':
      return (
        <g>
          <rect x="64" y="106" width="272" height="94" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          <polygon points="48,108 200,66 352,108" fill={accent} opacity="0.88" />
          {/* Windows */}
          {[92, 148, 204, 260].map((x) => (
            <rect key={x} x={x} y="128" width="34" height="32" rx="2" fill={soft} stroke={ink} strokeWidth="1.8" />
          ))}
          <line x1="0" y1="200" x2="400" y2="200" stroke={ink} strokeWidth="1.5" opacity="0.3" />
          {/* Flagpole */}
          <line x1={38 + Math.abs(dx)} y1="74" x2={38 + Math.abs(dx)} y2="200" stroke={ink} strokeWidth="2" />
          <rect x={38 + Math.abs(dx)} y="76" width="24" height="14" fill={accent} opacity="0.6" />
        </g>
      );

    case 'classroom_desk':
      return (
        <g>
          {/* Chalkboard */}
          <rect x="66" y="54" width="150" height="72" rx="2" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2" />
          <line x1="82" y1="78" x2="188" y2="78" stroke={accent} strokeWidth="2" opacity="0.6" />
          <line x1="82" y1="98" x2="152" y2="98" stroke={accent} strokeWidth="2" opacity="0.45" />
          {/* Desks & students */}
          {[116, 224, 300].map((x, idx) => (
            <g key={x} transform={`translate(${x + dx / 3}, ${144 + (idx % 2) * 6})`}>
              <circle cx="0" cy="-16" r="13" fill={ink} opacity="0.8" />
              <rect x="-26" y="18" width="52" height="10" fill={soft} stroke={ink} strokeWidth="1.8" />
              <rect x="-12" y="8" width="24" height="10" fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
            </g>
          ))}
        </g>
      );

    case 'backpack_flatlay':
      return (
        <g>
          <rect x="52" y="52" width="296" height="156" rx="6" fill={soft} />
          {/* Backpack */}
          <rect x={92 + dx / 2} y="78" width="84" height="104" rx="14" fill={accent} opacity="0.82" stroke={ink} strokeWidth="2" />
          <rect x={108 + dx / 2} y="128" width="52" height="36" rx="6" fill="#FFFFFF" opacity="0.85" />
          {/* Notebooks */}
          <rect x={204 + dx / 3} y="76" width="60" height="82" rx="2" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          <rect x={224 + dx / 3} y="92" width="60" height="82" rx="2" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
          {/* Pencils */}
          <line x1="306" y1="78" x2="306" y2="174" stroke={ink} strokeWidth="4" strokeLinecap="round" />
          <line x1="322" y1="88" x2="322" y2="174" stroke={accent} strokeWidth="4" strokeLinecap="round" />
        </g>
      );

    case 'walking_path':
      return (
        <g>
          <path d="M180 68 L220 68 L340 248 L60 248 Z" fill={soft} />
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${174 + i * 50 + dx / 3}, ${126 + i * 10})`}>
              <circle cx="0" cy="0" r="13" fill={ink} opacity="0.84" />
              <rect x="-12" y="18" width="24" height="38" rx="4" fill={i === 0 ? accent : '#FFFFFF'} stroke={ink} strokeWidth="1.8" />
              <line x1="-6" y1="56" x2="-12" y2="86" stroke={ink} strokeWidth="3" />
              <line x1="6" y1="56" x2="12" y2="86" stroke={ink} strokeWidth="3" />
            </g>
          ))}
        </g>
      );

    case 'reading_book':
      return (
        <g>
          {/* Open book */}
          <g transform={`translate(${200 + dx / 2}, 168)`}>
            <path d="M0 -34 Q-44 -48 -88 -26 L-88 28 Q-44 10 0 26 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
            <path d="M0 -34 Q44 -48 88 -26 L88 28 Q44 10 0 26 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
            <line x1="-66" y1="-16" x2="-18" y2="-10" stroke={accent} strokeWidth="2" opacity="0.6" />
            <line x1="-66" y1="0" x2="-18" y2="4" stroke={ink} strokeWidth="1.6" opacity="0.35" />
            <line x1="18" y1="-10" x2="66" y2="-16" stroke={accent} strokeWidth="2" opacity="0.6" />
            <line x1="18" y1="4" x2="66" y2="0" stroke={ink} strokeWidth="1.6" opacity="0.35" />
          </g>
          <circle cx={200 + dx / 2} cy={88} r="20" fill={accent} opacity="0.22" stroke={ink} strokeWidth="2" />
        </g>
      );

    case 'lesson_board':
      return (
        <g>
          {/* Flipchart easel */}
          <g transform={`translate(${126 + dx / 3}, 56)`}>
            <rect x="0" y="0" width="96" height="112" rx="3" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
            <line x1="18" y1="26" x2="78" y2="26" stroke={accent} strokeWidth="3" />
            <line x1="18" y1="48" x2="64" y2="48" stroke={ink} strokeWidth="2" opacity="0.35" />
            <line x1="18" y1="68" x2="72" y2="68" stroke={ink} strokeWidth="2" opacity="0.35" />
            <line x1="14" y1="112" x2="4" y2="156" stroke={ink} strokeWidth="2.5" />
            <line x1="82" y1="112" x2="92" y2="156" stroke={ink} strokeWidth="2.5" />
          </g>
          {/* Facilitator */}
          <g transform={`translate(${266 + dx / 3}, 102)`}>
            <circle cx="0" cy="0" r="15" fill={accent} opacity="0.9" />
            <path d="M-20 46 Q-18 18 0 18 Q18 18 20 46 L16 106 L-16 106 Z" fill={soft} stroke={ink} strokeWidth="2" />
            <line x1="-18" y1="36" x2="-46" y2="22" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'parent_workshop':
    case 'family_circle':
      return (
        <g>
          <ellipse cx="200" cy="184" rx="134" ry="26" fill={soft} stroke={ink} strokeWidth="1.5" opacity="0.8" />
          {[104, 152, 200, 248, 296].map((x, i) => (
            <g key={x} transform={`translate(${x + dx / 4}, ${i === 2 ? 108 : i % 2 === 0 ? 124 : 116})`}>
              <circle cx="0" cy="0" r="14" fill={i === 2 ? accent : ink} opacity="0.84" />
              <path d="M-18 52 Q-16 18 0 18 Q16 18 18 52 Z" fill={i % 2 === 0 ? '#FFFFFF' : soft} stroke={ink} strokeWidth="1.8" />
            </g>
          ))}
        </g>
      );

    case 'practical_demo':
      return (
        <g>
          <rect x="74" y="154" width="252" height="16" rx="3" fill={soft} stroke={ink} strokeWidth="2" />
          <circle cx={200 + dx / 2} cy={132} r="18" fill={accent} opacity="0.28" stroke={accent} strokeWidth="2" />
          {[128, 200, 272].map((x, i) => (
            <g key={x} transform={`translate(${x}, ${i === 1 ? 92 : 104})`}>
              <circle cx="0" cy="0" r="14" fill={i === 1 ? accent : ink} opacity="0.85" />
            </g>
          ))}
          <path d="M138 118 L184 134" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M262 118 L216 134" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'home_visit':
      return (
        <g>
          <rect x="52" y="76" width="144" height="122" fill={soft} stroke={ink} strokeWidth="1.8" />
          <polygon points="36,78 124,42 212,78" fill={accent} opacity="0.72" />
          <g transform={`translate(${240 + dx / 3}, 116)`}>
            <circle cx="0" cy="0" r="15" fill={ink} opacity="0.82" />
            <path d="M-20 48 Q-18 18 0 18 Q18 18 20 48 L18 82 L-18 82 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          </g>
          <g transform={`translate(${298 + dx / 3}, 116)`}>
            <circle cx="0" cy="0" r="15" fill={accent} opacity="0.86" />
            <path d="M-20 48 Q-18 18 0 18 Q18 18 20 48 L18 82 L-18 82 Z" fill={soft} stroke={ink} strokeWidth="2" />
          </g>
        </g>
      );

    case 'building_exterior':
      return (
        <g>
          <rect x="86" y="78" width="228" height="122" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
          <polygon points="68,80 200,48 332,80" fill={accent} opacity="0.85" />
          <rect x="172" y="138" width="56" height="62" fill={soft} stroke={ink} strokeWidth="2" />
          <rect x="108" y="106" width="42" height="40" fill={soft} stroke={ink} strokeWidth="1.8" />
          <rect x="250" y="106" width="42" height="40" fill={soft} stroke={ink} strokeWidth="1.8" />
          <line x1="0" y1="200" x2="400" y2="200" stroke={ink} strokeWidth="1.5" opacity="0.3" />
        </g>
      );

    case 'reception_desk':
      return (
        <g>
          <rect x="92" y="150" width="216" height="54" rx="4" fill={accent} opacity="0.18" stroke={ink} strokeWidth="2.2" />
          <g transform={`translate(${156 + dx / 3}, 106)`}>
            <circle cx="0" cy="0" r="14" fill={ink} opacity="0.82" />
            <path d="M-16 18 L16 18 L18 44 L-18 44 Z" fill={accent} opacity="0.85" />
          </g>
          <g transform={`translate(${244 - dx / 3}, 106)`}>
            <circle cx="0" cy="0" r="14" fill={accent} opacity="0.86" />
            <path d="M-16 18 L16 18 L18 44 L-18 44 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          </g>
          <rect x="184" y="140" width="32" height="10" rx="2" fill="#FFFFFF" stroke={ink} strokeWidth="1.6" />
        </g>
      );

    case 'guest_room':
      return (
        <g>
          {/* Window */}
          <rect x="148" y="56" width="104" height="62" rx="2" fill={soft} stroke={ink} strokeWidth="2" />
          {/* Bed */}
          <rect x="96" y="138" width="208" height="58" rx="6" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
          <rect x="106" y="146" width="84" height="24" rx="4" fill={soft} stroke={accent} strokeWidth="1.6" />
          <rect x="210" y="146" width="84" height="24" rx="4" fill={soft} stroke={accent} strokeWidth="1.6" />
          <rect x="96" y="170" width="208" height="26" rx="2" fill={accent} opacity="0.22" />
        </g>
      );

    case 'kitchen_meal':
      return (
        <g>
          <ellipse cx="200" cy="184" rx="126" ry="20" fill={soft} />
          {/* Serving bowls */}
          <g transform={`translate(${146 + dx / 3}, 148)`}>
            <path d="M-34 0 Q0 42 34 0 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
            <path d="M-24 -6 Q0 -26 24 -6" fill={accent} opacity="0.3" />
          </g>
          <g transform={`translate(${254 + dx / 3}, 148)`}>
            <path d="M-34 0 Q0 42 34 0 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
            <path d="M-22 -4 Q0 -22 22 -4" fill={accent} opacity="0.45" />
          </g>
          <path d="M194 114 Q200 96 194 82" stroke={accent} strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.6" />
          <path d="M210 118 Q216 98 210 86" stroke={accent} strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.6" />
        </g>
      );

    case 'maintenance_work':
      return (
        <g>
          <rect x="64" y="180" width="272" height="16" rx="3" fill={soft} />
          <g transform={`translate(${168 + dx / 3}, 98)`}>
            <circle cx="0" cy="0" r="15" fill={ink} opacity="0.82" />
            <path d="M-18 20 L18 20 L20 82 L-20 82 Z" fill={accent} opacity="0.8" />
          </g>
          {/* Wrench/tool shape */}
          <path d="M218 118 L272 152" stroke={ink} strokeWidth="5" strokeLinecap="round" />
          <circle cx="216" cy="116" r="11" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
        </g>
      );

    case 'church_exterior':
      return (
        <g>
          <rect x="116" y="102" width="168" height="98" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
          <polygon points="94,104 200,56 306,104" fill={accent} opacity="0.86" />
          {/* Simple cross */}
          <line x1="200" y1="30" x2="200" y2="62" stroke={ink} strokeWidth="3.5" />
          <line x1="188" y1="42" x2="212" y2="42" stroke={ink} strokeWidth="3.5" />
          <rect x="180" y="142" width="40" height="58" rx="18" fill={soft} stroke={ink} strokeWidth="2" />
          <line x1="0" y1="200" x2="400" y2="200" stroke={ink} strokeWidth="1.5" opacity="0.3" />
        </g>
      );

    case 'prayer_circle':
      return (
        <g>
          <circle cx="200" cy="144" r="64" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="5 5" opacity="0.55" />
          {[0, 1, 2, 3, 4].map((i) => {
            const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
            const cx = 200 + Math.cos(angle) * 58;
            const cy = 144 + Math.sin(angle) * 34;
            return (
              <g key={i} transform={`translate(${cx}, ${cy})`}>
                <circle cx="0" cy="-14" r="12" fill={i % 2 === 0 ? accent : ink} opacity="0.85" />
                <ellipse cx="0" cy="10" rx="14" ry="12" fill={soft} stroke={ink} strokeWidth="1.8" />
              </g>
            );
          })}
        </g>
      );

    case 'mentoring_pair':
      return (
        <g>
          <rect x="86" y="168" width="228" height="12" rx="4" fill={soft} stroke={ink} strokeWidth="1.6" />
          <g transform={`translate(${146 + dx / 3}, 100)`}>
            <circle cx="0" cy="0" r="16" fill={accent} opacity="0.88" />
            <path d="M-20 22 L20 22 L18 68 L-18 68 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          </g>
          <g transform={`translate(${254 + dx / 3}, 104)`}>
            <circle cx="0" cy="0" r="15" fill={ink} opacity="0.82" />
            <path d="M-18 22 L18 22 L16 64 L-16 64 Z" fill={soft} stroke={ink} strokeWidth="2" />
          </g>
        </g>
      );

    case 'youth_activity':
      return (
        <g>
          {[116, 174, 232, 286].map((x, idx) => (
            <g key={x} transform={`translate(${x + dx / 4}, ${idx % 2 === 0 ? 110 : 124})`}>
              <circle cx="0" cy="0" r="13" fill={idx % 2 === 0 ? accent : ink} opacity="0.85" />
              <path d="M-14 18 L14 18 L16 74 L-16 74 Z" fill={idx % 2 === 0 ? soft : '#FFFFFF'} stroke={ink} strokeWidth="1.8" />
              {idx % 2 === 0 && (
                <path d="M-12 22 L-26 -2" stroke={ink} strokeWidth="3" strokeLinecap="round" />
              )}
            </g>
          ))}
        </g>
      );

    case 'office_desk':
      return (
        <g>
          <rect x="86" y="156" width="228" height="12" rx="2" fill={soft} stroke={ink} strokeWidth="2" />
          {/* Laptop */}
          <polygon points="154,116 218,116 226,156 146,156" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          <rect x="164" y="124" width="44" height="24" fill={accent} opacity="0.2" />
          <g transform={`translate(${264 + dx / 4}, 102)`}>
            <circle cx="0" cy="0" r="14" fill={ink} opacity="0.84" />
            <path d="M-18 20 L18 20 L18 54 L-18 54 Z" fill={accent} opacity="0.72" />
          </g>
        </g>
      );

    case 'staff_portrait':
      return (
        <g>
          <circle cx="200" cy="100" r="32" fill={accent} opacity="0.2" stroke={ink} strokeWidth="2.2" />
          <path d="M136 206 Q140 144 200 144 Q260 144 264 206 Z" fill={accent} opacity="0.78" stroke={ink} strokeWidth="2" />
          <circle cx="200" cy="100" r="12" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="3 3" />
        </g>
      );

    case 'stage_speaker':
      return (
        <g>
          <rect x="64" y="54" width="160" height="86" rx="2" fill={soft} stroke={ink} strokeWidth="1.8" />
          <rect x="236" y="138" width="56" height="62" rx="3" fill={accent} opacity="0.25" stroke={ink} strokeWidth="2" />
          <g transform={`translate(${264}, 96)`}>
            <circle cx="0" cy="0" r="15" fill={ink} opacity="0.86" />
            <path d="M-18 18 L18 18 L18 42 L-18 42 Z" fill={accent} opacity="0.88" />
          </g>
        </g>
      );

    case 'team_group':
    case 'celebration_group':
      return (
        <g>
          {[96, 146, 200, 254, 304].map((x, idx) => (
            <g key={x} transform={`translate(${x}, ${idx === 2 ? 104 : idx % 2 === 1 ? 112 : 122})`}>
              <circle cx="0" cy="0" r="14" fill={idx === 2 ? accent : ink} opacity="0.84" />
              <path d="M-18 20 L18 20 L20 82 L-20 82 Z" fill={idx % 2 === 0 ? '#FFFFFF' : soft} stroke={ink} strokeWidth="1.8" />
            </g>
          ))}
        </g>
      );

    case 'document_clipboard':
      return (
        <g>
          <rect x="134" y="58" width="132" height="148" rx="8" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
          <rect x="172" y="46" width="56" height="22" rx="4" fill={accent} />
          {[96, 122, 148, 174].map((y, idx) => (
            <g key={y}>
              <rect x="156" y={y - 7} width="14" height="14" rx="2" fill={idx < 2 ? accent : soft} opacity={idx < 2 ? 0.8 : 1} stroke={ink} strokeWidth="1.5" />
              <line x1="182" y1={y} x2="244" y2={y} stroke={ink} strokeWidth="2.5" opacity="0.32" />
            </g>
          ))}
        </g>
      );

    case 'before_after':
      return (
        <g>
          <rect x="44" y="56" width="146" height="148" rx="4" fill={soft} stroke={ink} strokeWidth="1.8" />
          <rect x="210" y="56" width="146" height="148" rx="4" fill="#FFFFFF" stroke={accent} strokeWidth="2.2" />
          <line x1="200" y1="42" x2="200" y2="218" stroke={ink} strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="116" cy="134" r="24" fill={ink} opacity="0.16" />
          <circle cx="284" cy="134" r="28" fill={accent} opacity="0.72" />
        </g>
      );
    }
  })();

  return (
    <g transform={`translate(${tx}, ${ty}) scale(${scale})`}>
      {flip === -1 && motif !== 'interview_pair' && motif !== 'before_after' ? (
        <g transform="translate(400, 0) scale(-1, 1)">{content}</g>
      ) : (
        content
      )}
    </g>
  );
}

export const CompositionFrame: React.FC<CompositionFrameProps> = ({
  projectId,
  motif,
  orientation,
  shotCategory,
  order,
  variant,
  className = '',
  compact = false,
}) => {
  const meta = PROJECT_MAP[projectId] ?? {
    accentHex: '#0F5C5C',
    mutedBgHex: '#EDF4F7',
  };
  const ink = '#242320';
  const ratioLabel = orientation === 'portrait' ? '3:4 Portrait' : '3:2 Landscape';

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{ backgroundColor: meta.mutedBgHex }}
    >
      <svg
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        aria-hidden="true"
      >
        {/* Subtle Rule-of-Thirds viewfinder grid */}
        <g stroke={ink} strokeOpacity="0.09" strokeWidth="1">
          <line x1="133.3" y1="0" x2="133.3" y2="260" />
          <line x1="266.6" y1="0" x2="266.6" y2="260" />
          <line x1="0" y1="86.6" x2="400" y2="86.6" />
          <line x1="0" y1="173.3" x2="400" y2="173.3" />
        </g>

        {/* Camera viewfinder corner brackets */}
        <g stroke={meta.accentHex} strokeOpacity="0.45" strokeWidth="2" fill="none">
          <path d="M12 26 L12 12 L26 12" />
          <path d="M374 12 L388 12 L388 26" />
          <path d="M12 234 L12 248 L26 248" />
          <path d="M374 248 L388 248 L388 234" />
        </g>

        {/* Focal point reticle subtle */}
        <circle
          cx={orientation === 'portrait' ? 200 : 200 + shift(variant, 28, 14)}
          cy={118}
          r={48}
          fill="none"
          stroke={meta.accentHex}
          strokeOpacity="0.16"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />

        {/* Scene composition illustration */}
        {renderMotifArt(motif, meta.accentHex, ink, '#E7E4DC', variant, shotCategory)}
      </svg>

      {!compact && (
        <>
          <div className="absolute top-3.5 left-4.5 text-[10px] font-mono tabular-nums tracking-wide text-[#242320]/70">
            {projectId} {String(order).padStart(2, '0')}
          </div>
          <div className="absolute top-3.5 right-4.5 text-[10px] font-mono tracking-wide text-[#242320]/65">
            {ratioLabel}
          </div>
        </>
      )}
    </div>
  );
};
