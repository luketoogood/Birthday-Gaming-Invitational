import RoundRobinPage from '@/components/RoundRobinPage';

export default function BeybladePage() {
  return (
    <RoundRobinPage
      game="beyblade"
      title="Beyblade"
      emoji="🪀"
      description="Round Robin — Best of 5"
      maxScore={3}
    />
  );
}
