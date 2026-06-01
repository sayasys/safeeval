import Nav from '../../../components/landing/Nav';
import Footer from '../../../components/landing/Footer';
import AboutTabs from '../../../components/about/AboutTabs';
import Decisions from '../../../components/about/Decisions';

export const metadata = {
  title: 'Decisions -- SafeEval',
  description:
    'A decision log for hiring panels: the twelve adjudications in SafeEval where I picked an explicit position and rejected an alternative, each with the reasoning and the hiring signal it carries.',
};

// "Decisions" sub-tab of /about. The legacy /decisions path 308-redirects
// here (see next.config.js); the in-page #anchor deep-links are preserved.
export default function DecisionsPage() {
  return (
    <main className="min-h-screen bg-tool text-slate-800">
      <Nav current="/about" />
      <AboutTabs active="decisions" />
      <Decisions />
      <Footer />
    </main>
  );
}
