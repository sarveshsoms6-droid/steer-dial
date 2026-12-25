import { useAppStore } from '../store/useAppStore';
import type { ClaimRecord } from '../types/app';
import { cn } from '../utils/cn';
import { isClaimVisibleForDensity, TRUST_LABEL_META } from '../utils/trustLabels';

interface TrustClaimProps {
  text: string;
  claim: ClaimRecord;
  claimNumber: number;
}

export function TrustClaim({ text, claim, claimNumber }: TrustClaimProps) {
  const { labelDensity, selectedClaimId, selectClaim } = useAppStore();

  if (!isClaimVisibleForDensity(claim.label, labelDensity)) {
    return <span>{text}</span>;
  }

  const meta = TRUST_LABEL_META[claim.label];
  const Icon = meta.icon;
  const isSelected = selectedClaimId === claim.id;

  const words = text.split(' ');
  const tailWord = words.pop() ?? text;
  const leadText = words.join(' ');

  return (
    <button
      type="button"
      onClick={() => selectClaim(isSelected ? null : claim.id)}
      aria-pressed={isSelected}
      aria-label={`Claim ${claimNumber}, ${meta.labelText}: ${text}. Open trust inspector`}
      title={`${meta.labelText} (${claim.confidence} confidence) — tap to inspect`}
      className={cn(
        'inline text-left rounded px-0.5 -mx-0.5 transition-colors cursor-pointer focus-visible:outline-2',
        isSelected && 'font-medium'
      )}
      style={{
        backgroundColor: isSelected ? meta.tintVar : undefined,
        textDecorationLine: 'underline',
        textDecorationStyle: meta.underlineStyle,
        textDecorationColor: meta.underlineColorVar,
        textDecorationThickness: '2px',
        textUnderlineOffset: '4px',
      }}
    >
      {leadText ? `${leadText} ` : ''}
      <span className="whitespace-nowrap">
        {tailWord}
        <Icon
          className="w-3.5 h-3.5 inline align-middle ml-1 mr-0.5 shrink-0"
          style={{ color: meta.textColorVar }}
          aria-hidden="true"
        />
        <sup className="text-xs font-bold" style={{ color: meta.textColorVar }}>
          {claimNumber}
        </sup>
      </span>
    </button>
  );
}
