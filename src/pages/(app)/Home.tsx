import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
    },
  },
}

export default function Home() {
  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          This is a production-ready React application architecture.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[
          { title: 'Responsive Design', desc: 'Mobile-first approach with full responsive support' },
          { title: 'Dark Mode', desc: 'Built-in dark mode with system preference detection' },
          { title: 'State Management', desc: 'Zustand for simple and scalable state' },
          { title: 'Routing', desc: 'React Router with protected routes and authentication' },
          { title: 'API Layer', desc: 'Axios with interceptors and typed services' },
          { title: 'Component Library', desc: 'Reusable UI components with TailwindCSS' },
        ].map((item, i) => (
          <motion.div key={i} variants={itemVariants}>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
