import Overview from '../components/dashboard/Overview';
import PageHeading from '../components/common/PageHeading';

export default function Dashboard() {
  return (
    <>
      <PageHeading
        title="Global Money. Simplified."
        subtitle="Convert currencies with official reference rates, track how they move, and keep your favorites one tap away."
      />
      <Overview />
    </>
  );
}
