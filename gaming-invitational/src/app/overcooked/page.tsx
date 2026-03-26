import RoundRobinPage from '@/components/RoundRobinPage';

export default function OvecookedPage() {
  return (
    <RoundRobinPage
      game="overcooked"
      title="Overcooked"
      emoji="🍳"
      description="Round Robin — Best of 1"
      maxScore={2}
    />
  );
}
