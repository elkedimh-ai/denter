import { useEffect, useRef } from 'react';
import { X, Check, Users, ShieldAlert } from 'lucide-react';
import { Group } from '../types/schedule';

export interface GroupSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentGroup: Group;
  onSelectGroup: (group: Group) => void;
  groups?: Group[];
}

export default function GroupSelectorModal({
  isOpen,
  onClose,
  currentGroup,
  onSelectGroup,
  groups,
}: GroupSelectorModalProps) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Body scroll lock and Escape key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const actualGroups = (groups || []).filter(
    (g) => g.id !== 'group-promo' && g.id !== 'all-groups'
  );

  const optionsList: Group[] = [
    { id: 'all-groups', name: 'All Groups' },
    ...actualGroups,
  ];

  return (
    <dialog 
      open
      aria-labelledby="group-selector-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3.5 w-full h-full max-w-none max-h-none m-0 border-none bg-transparent"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close modal backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-md animate-fadeIn cursor-default border-none"
      />
      <div 
        className="w-full max-w-md glass-card p-5 sm:p-6 border border-[var(--bg-glass-border)] shadow-2xl relative animate-scaleUp max-h-[90vh] overflow-y-auto z-10"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 w-9 h-9 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--bg-glass-border)] transition-colors"
          aria-label="Close group selector"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-sky-aqua-500/15 text-sky-aqua-400 border border-sky-aqua-500/30">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 id="group-selector-title" className="text-base font-bold text-[var(--text-primary)]">
              Select Student Group
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Choose your promotion group to view your personalized schedule.
            </p>
          </div>
        </div>

        {/* Group Options List */}
        <div className="space-y-2 mb-5">
          {optionsList.map((grp) => {
            const isSelected =
              currentGroup &&
              (currentGroup.id === grp.id ||
                (grp.id === 'all-groups' && (currentGroup.id === 'all-groups' || currentGroup.id === 'group-promo')));

            return (
              <div
                key={grp.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  onSelectGroup(grp);
                  onClose();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectGroup(grp);
                    onClose();
                  }
                }}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors duration-200 ${
                  isSelected
                    ? 'bg-sky-aqua-500/15 border-sky-aqua-500/50 text-sky-aqua-400 shadow-md shadow-sky-aqua-500/5'
                    : 'bg-[var(--bg-primary)] border-[var(--bg-glass-border)] hover:border-sky-aqua-500/30 text-[var(--text-primary)]'
                }`}
              >
                <div>
                  <div className="font-bold text-xs sm:text-sm flex items-center gap-2">
                    <span>{grp.name}</span>
                    {isSelected && (
                      <span className="text-[9px] bg-sky-aqua-500 text-black px-2 py-0.2 rounded-full font-mono font-extrabold">
                        ACTIVE
                      </span>
                    )}
                  </div>
                </div>

                <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                  isSelected ? 'border-sky-aqua-500 bg-sky-aqua-500 text-black' : 'border-[var(--bg-glass-border)] text-transparent'
                }`}>
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] text-[11px] text-[var(--text-muted)] flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-sky-aqua-400 flex-shrink-0 mt-0.5" />
          <span>Saved locally on your device. Change group anytime from the header.</span>
        </div>

      </div>
    </dialog>
  );
}
