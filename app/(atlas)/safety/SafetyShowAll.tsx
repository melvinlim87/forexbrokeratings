'use client';

/** "Show all" under the shortened verdict list; SafetyFilters hides it once everything is visible. */
export default function SafetyShowAll({ total }: { total: number }) {
  return (
    <div data-risk-more className="mt-6 flex justify-center">
      <button type="button" className="atl-btn px-6" onClick={() => window.dispatchEvent(new Event('safety:all'))}>
        Show all {total} brokers
      </button>
    </div>
  );
}
