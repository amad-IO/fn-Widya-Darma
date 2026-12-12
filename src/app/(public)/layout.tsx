import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import VisitorTracker from "@/components/analytics/VisitorTracker";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="site-shell">
      <VisitorTracker />
      <Navbar />
      <main id="main-content">{children}</main>
      <Footer />
    </div>
  );
}
