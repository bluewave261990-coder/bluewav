import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';

export function Footer() {
  const brand = useTranslations('brand');
  const common = useTranslations('common');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#050912] pb-24 text-bw-muted lg:pb-0">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <BlueWavesLogo />
          <p className="text-sm font-medium text-white">{brand('tagline')}</p>
          <p className="text-xs leading-relaxed text-bw-muted">{brand('secondaryTagline')}</p>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-white">
            Divisions
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/music-production" className="hover:text-bw-cyan transition">Music Production</Link></li>
            <li><Link href="/recording-studio" className="hover:text-bw-cyan transition">Recording Studio</Link></li>
            <li><Link href="/academy" className="hover:text-bw-cyan transition">Music Academy</Link></li>
            <li><Link href="/courses" className="hover:text-bw-cyan transition">All Courses</Link></li>
            <li><Link href="/facilities" className="hover:text-bw-cyan transition">Studio Facilities</Link></li>
            <li><Link href="/pricing" className="hover:text-bw-cyan transition">Pricing &amp; Packages</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-white">
            Explore
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/portfolio" className="hover:text-bw-cyan transition">Music Portfolio</Link></li>
            <li><Link href="/player" className="hover:text-bw-cyan transition">Audio Player</Link></li>
            <li><Link href="/videos" className="hover:text-bw-cyan transition">Video Portfolio</Link></li>
            <li><Link href="/gallery" className="hover:text-bw-cyan transition">Gallery</Link></li>
            <li><Link href="/artists" className="hover:text-bw-cyan transition">Our Artists</Link></li>
            <li><Link href="/faculty" className="hover:text-bw-cyan transition">Our Faculty</Link></li>
            <li><Link href="/events" className="hover:text-bw-cyan transition">Workshops &amp; Events</Link></li>
            <li><Link href="/blog" className="hover:text-bw-cyan transition">Blog</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-white">
            Quick Actions &amp; Legal
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/admission" className="hover:text-bw-cyan transition">Online Admission</Link></li>
            <li><Link href="/book-studio" className="hover:text-bw-cyan transition">Book Studio</Link></li>
            <li><Link href="/book-demo" className="hover:text-bw-cyan transition">Book Demo Class</Link></li>
            <li><Link href="/careers" className="hover:text-bw-cyan transition">Careers</Link></li>
            <li><Link href="/faq" className="hover:text-bw-cyan transition">FAQ</Link></li>
            <li><Link href="/contact" className="hover:text-bw-cyan transition">Contact Us</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-bw-cyan transition">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-bw-cyan transition">Terms &amp; Conditions</Link></li>
            <li><Link href="/refund-policy" className="hover:text-bw-cyan transition">Cancellation &amp; Refund</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {year} {brand('name')}. {common('allRights')}
          </p>
          <p className="text-bw-muted/80">INR (₹) · DD/MM/YYYY · Asia/Kolkata (IST)</p>
        </div>
      </div>
    </footer>
  );
}
