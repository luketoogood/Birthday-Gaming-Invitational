import RoundRobinPage from '@/components/RoundRobinPage';

export default function WiiTennisPage() {
  return (
    <RoundRobinPage
      game="wii-tennis"
      title="Wii Tennis"
      emoji="🎾"
      description="Round Robin — Best of 5"
      maxScore={3}
    />
  );
}
