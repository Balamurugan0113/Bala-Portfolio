/* Simple drawn screens for projects without a public screenshot. */

export const ChatArt = () => (
  <svg viewBox="0 0 320 200" aria-hidden="true">
    <rect width="320" height="200" fill="#08161b" />
    <rect x="24" y="24" width="150" height="40" rx="10" fill="#17323a" />
    <rect x="38" y="40" width="112" height="8" rx="4" fill="#f4ede2" />
    <rect x="104" y="78" width="192" height="66" rx="10" fill="#e9a679" />
    <path d="M124 98H272M124 114H244M124 130H200" stroke="#1a0f08" strokeWidth="8" strokeLinecap="round" />
    <rect x="24" y="160" width="272" height="24" rx="10" fill="none" stroke="#37565e" />
  </svg>
);

export const LoadArt = () => (
  <svg viewBox="0 0 320 200" aria-hidden="true">
    <rect width="320" height="200" fill="#08161b" />
    <path d="M24 50H296M24 90H296M24 130H296M24 170H296" stroke="#1f3840" />
    <path d="M24 168C70 165 80 130 116 118S170 60 206 56S260 48 296 34V170H24Z" fill="#17323a" />
    <path d="M24 168C70 165 80 130 116 118S170 60 206 56S260 48 296 34" fill="none" stroke="#e9a679" strokeWidth="4" />
    <path d="M24 160C90 158 130 150 170 144S250 126 296 122" fill="none" stroke="#5fb0b3" strokeWidth="3" />
  </svg>
);

export const BoardArt = () => (
  <svg viewBox="0 0 320 200" aria-hidden="true">
    <rect width="320" height="200" fill="#08161b" />
    <g fill="#10262d">
      <rect x="20" y="22" width="86" height="156" rx="8" />
      <rect x="117" y="22" width="86" height="156" rx="8" />
      <rect x="214" y="22" width="86" height="156" rx="8" />
    </g>
    <g fill="#e9a679">
      <rect x="29" y="34" width="68" height="32" rx="6" />
      <rect x="126" y="34" width="68" height="32" rx="6" />
      <rect x="223" y="34" width="68" height="32" rx="6" />
    </g>
    <g fill="#2f6067">
      <rect x="29" y="74" width="68" height="32" rx="6" />
      <rect x="29" y="114" width="68" height="32" rx="6" />
      <rect x="126" y="74" width="68" height="32" rx="6" />
    </g>
  </svg>
);
