import { useState } from 'react';

export default function BeforeAfterSlider({ beforeUrl, afterUrl, alt = 'Edited image' }) {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative w-full max-w-2xl h-[55vh] min-h-[280px] max-h-[520px] rounded-lg overflow-hidden border border-border select-none bg-[linear-gradient(45deg,#18181B_25%,transparent_25%),linear-gradient(-45deg,#18181B_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#18181B_75%),linear-gradient(-45deg,transparent_75%,#18181B_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0]">
      <img
        src={afterUrl}
        alt={`${alt} processed`}
        className="absolute inset-0 w-full h-full object-contain"
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeUrl}
          alt={`${alt} original`}
          className="w-full h-full object-contain bg-primary-bg"
        />
      </div>
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-primary-purple pointer-events-none"
        style={{ left: `${position}%` }}
      />
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-label="Before and after comparison slider"
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
      />
      <span className="absolute top-3 left-3 px-2 py-0.5 text-[11px] font-medium rounded bg-black/70 text-primary-text">
        Before
      </span>
      <span className="absolute top-3 right-3 px-2 py-0.5 text-[11px] font-medium rounded bg-primary-purple/80 text-primary-text">
        After
      </span>
    </div>
  );
}
