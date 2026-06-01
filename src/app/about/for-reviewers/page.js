import Nav from '../../../components/landing/Nav';
import Footer from '../../../components/landing/Footer';
import AboutTabs from '../../../components/about/AboutTabs';
import ForReviewers from '../../../components/about/ForReviewers';

export const metadata = {
  title: 'For reviewers -- SafeEval',
  description:
    'A reading order for hiring panels and reviewers: what to open in 5 minutes, 30 minutes, or an hour, and the three hiring signals to look for while you read.',
};

// "For reviewers" sub-tab of /about. The legacy /for-reviewers path
// 308-redirects here (see next.config.js).
export default function ForReviewersPage() {
  return (
    <main className="min-h-screen bg-tool text-slate-800">
      <Nav current="/about" />
      <AboutTabs active="for-reviewers" />
      <ForReviewers />
      <Footer />
    </main>
  );
}
