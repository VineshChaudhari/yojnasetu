/**
 * DemoMode v2 — passes full demoInfo to runDemo so each character gets correct intro.
 * Also respects current language for button labels.
 */
import { ALL_DEMO_PROFILES } from '../data/demoProfiles';

export function DemoMode({ onRunDemo, visible, language = 'hi' }) {
  if (!visible) return null;

  return (
    <div className="px-4 pb-3 pt-1 bg-white border-t border-gray-100">
      <p className="text-xs text-gray-400 text-center py-2 font-hindi">
        {language === 'hi' ? '— या Demo देखें —' : '— Or try a demo profile —'}
      </p>
      <div className="flex gap-2">
        {Object.entries(ALL_DEMO_PROFILES).map(([key, demo]) => (
          <button
            key={key}
            onClick={() => onRunDemo(demo.profile, language, demo)}
            className="
              flex-1 flex flex-col items-center gap-1
              bg-gray-50 border border-gray-200 rounded-2xl
              px-2 py-3 text-center
              hover:border-saffron-300 hover:bg-saffron-50
              active:bg-saffron-100 active:scale-95
              transition-all duration-150 shadow-sm
            "
          >
            <span className="text-xl">{demo.emoji}</span>
            <span className="text-xs font-medium text-gray-700 font-hindi leading-tight">
              {language === 'hi' ? demo.labelHi : demo.label}
            </span>
            <span className="text-xs text-gray-400">{demo.state}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default DemoMode;
