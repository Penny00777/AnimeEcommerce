import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Printer, Palette, Sparkles, Wrench } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import heroImage from '../assets/anw-min.webp'
import { fetchProducts } from '../services/productApi.js'
import ProductCard from '../components/ProductCard.jsx'
import { useCart } from '../context/CartContext.jsx'
import toast from 'react-hot-toast'

function HomePage() {
  const [searchParams] = useSearchParams()
  const query = (searchParams.get('q') || '').trim()
  const { addItem } = useCart()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [total, setTotal] = useState(0)

  const handleAddToCart = async (product) => {
    try {
      await addItem(product, 1)
      toast.success(`${product.name} added to cart`)
    } catch (error) {
      toast.error(error.message || 'Failed to add to cart')
    }
  }

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!query) {
        setProducts([])
        setTotal(0)
        setError('')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        const data = await fetchProducts({ q: query })
        if (!cancelled) {
          const list = data?.products || []
          setProducts(list)
          setTotal(list.length)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load products')
          setProducts([])
          setTotal(0)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [query])

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-8 lg:px-6 lg:pt-12">
      {/* Hero Section */}
      <section className="mb-32 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="space-y-6 lg:pr-8"
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-rose-200">
            Next-gen 3D printing
            <span className="h-1 w-1 rounded-full bg-rose-400" />
            Anime, Marvel, Mythology & more
          </p>

          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl lg:text-5xl">
            Premium 3D printed collectibles for true fans.
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Each statue starts as a digital sculpt, is printed on studio-grade 3D printers, then
            carefully sanded, primed, airbrushed, and detailed by hand before we pack it in
            collector-safe boxes.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/category/anime"
              className="rounded-full bg-rose-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600"
            >
              Shop anime figures
            </Link>
            <Link
              to="/category/marvel"
              className="rounded-full border border-white/15 bg-slate-950/70 px-4 py-2.5 text-sm font-medium text-slate-100 hover:border-rose-400/70 hover:text-rose-100"
            >
              Explore Marvel lineup
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-slate-400 sm:text-xs">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>High-detail resin printing</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              <span>Nepal-wide delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
              <span>Secure packaging, collector-safe</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span>Local pickup available</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.08 }}
          className="relative"
        >
          <div className="pointer-events-none absolute -inset-6 rounded-[2.25rem] bg-[radial-gradient(circle_at_0%_0%,#fb7185_0,transparent_55%),radial-gradient(circle_at_100%_100%,#38bdf8_0,transparent_55%)] opacity-60 blur-2xl dark:opacity-80" />
          <div className="relative focus:outline-none">
            <img
              src={heroImage}
              alt="3D printed anime figure preview"
              className="w-full h-auto object-contain select-none focus:outline-none"
              loading="lazy"
              tabIndex={-1}
              style={{ 
                outline: 'none', 
                border: 'none', 
                display: 'block',
                userSelect: 'none',
                WebkitUserSelect: 'none',
                MozUserSelect: 'none',
                msUserSelect: 'none'
              }}
              onMouseDown={(e) => e.preventDefault()}
              onContextMenu={(e) => e.preventDefault()}
            />
          </div>
        </motion.div>
      </section>

      {query && (
        <section className="mb-32 space-y-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-slate-200/50 pb-4 dark:border-slate-800/50">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-slate-400">
                Search Results
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
                Results for "{query}"
              </h2>
            </div>
            {products.length > 0 && (
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {products.length} item{products.length === 1 ? '' : 's'}
              </p>
            )}
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-52 animate-pulse rounded-3xl border border-slate-200/70 bg-slate-100/60 dark:border-slate-800/80 dark:bg-slate-900/60"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/5 p-4 text-sm text-rose-100">
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300/70 bg-slate-50/80 p-6 text-sm text-slate-500 dark:border-slate-700/70 dark:bg-slate-950/60 dark:text-slate-400">
              No products match this search yet. Try a different keyword or browse by category.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} onAddToCart={handleAddToCart} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Behind the Print Section */}
      <section className="mb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="space-y-6"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-slate-400">
              Behind the print
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
              How your 3D statue comes to life
            </h2>
          </div>
          <p className="max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            From the first sketch to the final clear coat, every piece passes through a full studio
            workflow. We use professional tools and machines to keep tiny anime details, flowing
            capes, and battle damage razor sharp.
          </p>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-6 text-sm shadow-sm dark:border-slate-800/80 dark:bg-slate-950/80">
              <div className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-rose-500">
                <Wrench className="h-5 w-5" />
                <span>Digital sculpting</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Artists sculpt every character in 3D software, posing them dynamically and
                exaggerating key anime features so they read perfectly when printed.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-6 text-sm shadow-sm dark:border-slate-800/80 dark:bg-slate-950/80">
              <div className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-emerald-500">
                <Printer className="h-5 w-5" />
                <span>High-resolution printing</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Models are sliced and printed on 8K resin printers so you can see fabric folds,
                hair strands, and armor plates even at small scales.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-6 text-sm shadow-sm dark:border-slate-800/80 dark:bg-slate-950/80">
              <div className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-sky-500">
                <Wrench className="h-5 w-5" />
                <span>Support removal & sanding</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                After printing, supports are removed by hand and each piece is sanded so surfaces
                feel smooth and ready for paint.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-6 text-sm shadow-sm dark:border-slate-800/80 dark:bg-slate-950/80">
              <div className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-amber-500">
                <Palette className="h-5 w-5" />
                <span>Painting & clear coat</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Primers, airbrushed gradients, tiny brush details, and a protective clear coat bring
                anime skin tones, metallic armor, and energy effects to life.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-6 text-sm shadow-sm dark:border-slate-800/80 dark:bg-slate-950/80">
              <div className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-emerald-500">
                <Printer className="h-5 w-5" />
                <span>Studio-grade machines</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                We run dedicated resin and filament printers, tuned for sharp detail and reliable
                production. Every printer is calibrated for smooth layer lines and strong parts.
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Tools & Materials Section */}
      <section className="mb-32 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="space-y-3"
        >
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-slate-400">
            Tools & materials
          </p>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            Professional tools for hobby-grade obsession
          </h2>
          <p className="max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            We combine industrial machines with hand-finishing so you get crisp 3D prints that still
            feel like art pieces, not mass-produced toys.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            whileHover={{ y: -4, scale: 1.01 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-slate-50/80 p-5 text-sm shadow-sm dark:border-slate-800/80 dark:bg-slate-950/70"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-medium text-slate-100 dark:bg-slate-900/90">
              <Printer className="h-3.5 w-3.5 text-sky-400" />
              <span>Resin printers</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Used for characters, faces, and armor where every crease matters. Resin captures tiny
              anime expressions without visible layer lines.
            </p>
          </motion.article>

          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            whileHover={{ y: -4, scale: 1.01 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-slate-50/80 p-5 text-sm shadow-sm dark:border-slate-800/80 dark:bg-slate-950/70"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-medium text-slate-100 dark:bg-slate-900/90">
              <Wrench className="h-3.5 w-3.5 text-emerald-400" />
              <span>Finishing tools</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              Precision cutters, sanding sticks, micro files, and polishing pads smooth every edge
              before the first drop of paint goes on.
            </p>
          </motion.article>

          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            whileHover={{ y: -4, scale: 1.01 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-slate-50/80 p-5 text-sm shadow-sm dark:border-slate-800/80 dark:bg-slate-950/70"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-medium text-slate-100 dark:bg-slate-900/90">
              <Palette className="h-3.5 w-3.5 text-amber-400" />
              <span>Paints & airbrush</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              We mix inks, acrylics, and metallics, sprayed through airbrushes and applied with fine
              brushes for gradients, cell-shaded looks, and battle damage.
            </p>
          </motion.article>
        </div>
      </section>

      {/* Coloring & Finishing Section */}
      <section className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="space-y-3"
        >
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-slate-400">
            Coloring & finishing
          </p>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            From raw resin to display-ready art
          </h2>
          <p className="max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            See the journey from unpainted gray print to fully colored figure. Each piece passes
            through priming, shading, detailing, and sealing so it survives the shelf, not just
            the photoshoot.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="overflow-hidden rounded-3xl border border-slate-200/70 bg-slate-900/90 text-sm shadow-[0_16px_40px_rgba(15,23,42,0.7)] dark:border-slate-800/80"
          >
            <img
              src="https://images.unsplash.com/photo-1582719478250-cc67a3a5cd79?auto=format&fit=crop&w=900&q=80"
              alt="3D printer building a detailed part layer by layer"
              className="h-44 w-full object-cover object-center sm:h-52"
              loading="lazy"
            />
            <figcaption className="space-y-2 p-4">
              <p className="text-sm font-semibold text-slate-100">Raw 3D print</p>
              <p className="text-xs leading-relaxed text-slate-400">
                Fresh from the printer: visible supports and matte resin straight out of the cure
                station.
              </p>
            </figcaption>
          </motion.figure>

          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="overflow-hidden rounded-3xl border border-slate-200/70 bg-slate-900/90 text-sm shadow-[0_16px_40px_rgba(15,23,42,0.7)] dark:border-slate-800/80"
          >
            <img
              src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80"
              alt="Artist airbrushing and hand painting a figurine"
              className="h-44 w-full object-cover object-center sm:h-52"
              loading="lazy"
            />
            <figcaption className="space-y-1 p-3">
              <p className="text-[11px] font-medium text-slate-100">Priming & base colors</p>
              <p className="text-[11px] text-slate-400">
                Smooth primers and base coats lay the foundation before gradients, shadows, and
                highlights.
              </p>
            </figcaption>
          </motion.figure>

          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="overflow-hidden rounded-3xl border border-slate-200/70 bg-slate-900/90 text-sm shadow-[0_16px_40px_rgba(15,23,42,0.7)] dark:border-slate-800/80"
          >
            <img
              src="https://images.unsplash.com/photo-1526498460520-4c246339dccb?auto=format&fit=crop&w=900&q=80"
              alt="Finished painted 3D printed anime statue on a desk"
              className="h-44 w-full object-cover object-center sm:h-52"
              loading="lazy"
            />
            <figcaption className="space-y-1 p-3">
              <p className="text-[11px] font-medium text-slate-100">Final display piece</p>
              <p className="text-[11px] text-slate-400">
                Fully painted, sealed, and ready for your shelf — with colors tuned to look great
                both in person and on camera.
              </p>
            </figcaption>
          </motion.figure>
        </div>
      </section>
    </div>
  )
}

export default HomePage
