import { Trash2 } from 'lucide-react';
import PageHeading from '../components/common/PageHeading';
import RecentConversions from '../components/dashboard/RecentConversions';
import { useApp } from '../context/AppContext';

export default function History() {
  const { history, clearHistory, toast } = useApp();
  return (
    <>
      <PageHeading title="Conversion History" subtitle="Saved on this device only. Select an entry to restore it in the converter.">
        {history.length > 0 && (
          <button
            type="button"
            className="btn-danger"
            onClick={() => {
              clearHistory();
              toast('History cleared');
            }}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear history
          </button>
        )}
      </PageHeading>
      <section className="card" aria-label="Conversion history">
        <RecentConversions full />
      </section>
    </>
  );
}
