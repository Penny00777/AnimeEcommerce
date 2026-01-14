import { Link } from 'react-router-dom'
import { BRAND_NAME, BRAND_TAGLINE } from '../../config/branding.js'
import logo from '../../assets/logolargenobg.png'

function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white/80 px-4 py-10 text-xs text-slate-600 backdrop-blur-sm transition-colors duration-300 dark:border-slate-800 dark:bg-slate-950/80 dark:text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <Link to="/" className="flex items-center">
              <img
                src={logo}
                alt={BRAND_NAME}
                className="h-20 w-auto object-contain drop-shadow-md sm:h-15 sm:w-auto"
              />
            </Link>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Studio-grade 3D printing for anime and pop culture collectors in Nepal.
            </p>
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              Every statue passes through sculpting, high-resolution printing, sanding, hand
              painting, and a protective clear coat before it reaches your shelf. We deliver
              nationwide across Nepal.
            </p>
          </div>

          <div className="grid flex-1 gap-6 sm:grid-cols-3">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                Quick links
              </p>
              <nav className="flex flex-col gap-1.5 text-[11px]">
                <Link to="/" className="hover:text-rose-500">
                  Home
                </Link>
                <Link to="/category/anime" className="hover:text-rose-500">
                  Anime figures
                </Link>
                <Link to="/category/marvel" className="hover:text-rose-500">
                  Marvel lineup
                </Link>
                <Link to="/support" className="hover:text-rose-500">
                  Support &amp; contact
                </Link>
                <Link to="/legal/privacy" className="hover:text-rose-500">
                  Privacy policy
                </Link>
                <Link to="/legal/terms" className="hover:text-rose-500">
                  Terms &amp; conditions
                </Link>
                <Link to="/legal/refunds" className="hover:text-rose-500">
                  Refund &amp; cancellation
                </Link>
                <Link to="/legal/shipping" className="hover:text-rose-500">
                  Shipping policy
                </Link>
              </nav>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                3D printing process
              </p>
              <ul className="space-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <li>• Digital sculpt & pose the character</li>
                <li>• Print parts on 8K resin machines</li>
                <li>• Remove supports, sand, and test fit</li>
                <li>• Prime, paint, and shade by hand</li>
                <li>• Seal with a clear protective coat</li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                In the studio
              </p>
              <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-slate-900/90 shadow-sm dark:border-slate-800/80">
                <img
                  src="https://images.unsplash.com/photo-1556012018-50c5c0da73bf?auto=format&fit=crop&w=600&q=80"
                  alt="Close-up of a 3D printer working on a detailed model"
                  className="h-20 w-full object-cover object-center"
                  loading="lazy"
                />
                <div className="space-y-1 p-2.5">
                  <p className="text-[11px] font-medium text-slate-100">Tools & machines</p>
                  <p className="text-[11px] text-slate-400">
                    Resin printers, wash & cure stations, sanding tools, airbrushes, and tiny
                    brushes bring every figure to life.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-slate-200/70 pt-4 text-[11px] text-slate-500 dark:border-slate-800/80 dark:text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Aakaran. All rights reserved.</p>
          <div className="flex flex-wrap gap-3">
            <span>Carefully packed for collectors.</span>
            <span className="hidden h-1 w-1 rounded-full bg-slate-400 sm:inline" />
            <span>Made with studio tools, finished by hand.</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
