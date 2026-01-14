import { Link } from 'react-router-dom'
import { Home, Search } from 'lucide-react'
import { motion } from 'framer-motion'

function NotFoundPage() {
  return (
    <div className="flex min-h-[calc(100vh-6rem)] items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="mb-6 text-8xl font-bold text-rose-500/20"
        >
          404
        </motion.div>
        <h1 className="mb-3 text-2xl font-semibold text-slate-100">Page Not Found</h1>
        <p className="mb-8 text-slate-400">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-full bg-rose-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600"
          >
            <Home className="h-4 w-4" />
            Go Home
          </Link>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-full border border-white/15 bg-slate-900/70 px-6 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800"
          >
            <Search className="h-4 w-4" />
            Browse Products
          </Link>
        </div>
      </motion.div>
    </div>
  )
}

export default NotFoundPage

