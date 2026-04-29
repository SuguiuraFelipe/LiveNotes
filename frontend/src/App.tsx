import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import NotePage from './pages/NotePage'

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme') === 'dark'
    // Apply immediately to avoid flash of wrong theme
    if (saved) document.documentElement.classList.add('dark')
    return saved
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggleTheme = () => setIsDark(prev => !prev)

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="/notes/:id" element={<NotePage isDark={isDark} onToggleTheme={toggleTheme} />} />
      </Routes>
    </BrowserRouter>
  )
}
