import Nav from '../../components/landing/Nav';
import Footer from '../../components/landing/Footer';
import AboutTabs from '../../components/about/AboutTabs';
import AboutMe from '../../components/about/AboutMe';

export const metadata = {
  title: 'About -- Steven Sayasy',
  description:
    'Who built SafeEval, why, and what I am optimizing for next. A portfolio note from Steven Sayasy on treating Trust & Safety as an engineering and policy problem at once.',
};

// /about is a three-tab section: "About me" (this default), "For reviewers",
// and "Decisions". The latter two used to be top-level routes; they were
// collapsed in here so the global nav carries one "About" link. Each tab is a
// real nested route (/about, /about/for-reviewers, /about/decisions).
export default function AboutPage() {
  return (
    <main className="min-h-screen bg-tool text-slate-800">
      <Nav current="/about" />
      <AboutTabs active="about-me" />
      <AboutMe />
      <Footer />
    </main>
  );
}
