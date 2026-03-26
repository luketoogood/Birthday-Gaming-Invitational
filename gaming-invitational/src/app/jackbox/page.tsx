import PlacementPage from '@/components/PlacementPage';

const JACKBOX_POINTS = { 1: 4, 2: 3, 3: 2, 4: 1, 5: 0, 6: 0 };

export default function JackboxPage() {
  return (
    <PlacementPage
      game="jackbox"
      title="Jackbox"
      emoji="🎲"
      description="Team Placement Tracker — Host Code Required"
      pointsMap={JACKBOX_POINTS}
    />
  );
}
