import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Gamepad2, Search, Star, Play, User, Settings, Zap, Trophy, Clock, LogOut, Shield, Plus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { GameUpload } from '@/components/GameUpload.jsx'
import { GamePlayer } from '@/components/GamePlayer.jsx'
import { GameCard } from '@/components/GameCard.jsx'
import { Auth } from '@/components/Auth.jsx'
import { gameService, authService, adminService } from '@/lib/supabase.js'
import './App.css'

// Mock game data for demonstration (fallback if database is empty)
const mockGames = [
  {
    id: 1,
    title: "Cyber Runner",
    description: "Fast-paced cyberpunk endless runner with neon aesthetics",
    category: "Action",
    thumbnail: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=300&fit=crop",
    rating: 4.8,
    plays: 15420,
    lastPlayed: "2 hours ago"
  },
  {
    id: 2,
    title: "Puzzle Master",
    description: "Mind-bending puzzles that challenge your logic and creativity",
    category: "Puzzle",
    thumbnail: "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=400&h=300&fit=crop",
    rating: 4.6,
    plays: 8930,
    lastPlayed: "1 day ago"
  },
  {
    id: 3,
    title: "Space Explorer",
    description: "Explore vast galaxies and discover alien civilizations",
    category: "Adventure",
    thumbnail: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=400&h=300&fit=crop",
    rating: 4.9,
    plays: 23150,
    lastPlayed: "3 days ago"
  },
  {
    id: 4,
    title: "Racing Thunder",
    description: "High-speed racing with customizable cars and tracks",
    category: "Racing",
    thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
    rating: 4.7,
    plays: 12680,
    lastPlayed: "5 days ago"
  },
  {
    id: 5,
    title: "Strategy Empire",
    description: "Build your empire and conquer the world with tactical gameplay",
    category: "Strategy",
    thumbnail: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
    rating: 4.5,
    plays: 9870,
    lastPlayed: "1 week ago"
  },
  {
    id: 6,
    title: "RPG Quest",
    description: "Epic fantasy adventure with character progression and magic",
    category: "RPG",
    thumbnail: "https://images.unsplash.com/photo-1578662015928-3dae4d2bc7c5?w=400&h=300&fit=crop",
    rating: 4.8,
    plays: 18750,
    lastPlayed: "2 weeks ago"
  }
]

const categories = ["All", "Action", "Puzzle", "Adventure", "Racing", "Strategy", "RPG", "Arcade", "Sports", "Simulation"]

function App() {
  // State management
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [games, setGames] = useState([])
  const [filteredGames, setFilteredGames] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedGame, setSelectedGame] = useState(null)
  const [isGamePlayerOpen, setIsGamePlayerOpen] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  
  // Authentication state
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)

  // Load games from Supabase
  const loadGames = async () => {
    setIsLoading(true)
    try {
      const supabaseGames = await gameService.getAllGames()
      if (supabaseGames.length > 0) {
        setGames(supabaseGames)
      } else {
        // Fallback to mock data if no games in database
        setGames(mockGames)
      }
    } catch (error) {
      console.error('Error loading games:', error)
      // Fallback to mock data
      setGames(mockGames)
    } finally {
      setIsLoading(false)
    }
  }

  // Check authentication status and admin role
  const checkAuthStatus = async () => {
    try {
      const currentUser = await authService.getCurrentUser()
      setUser(currentUser)
      
      if (currentUser) {
        const adminStatus = await adminService.isAdmin()
        setIsAdmin(adminStatus)
      } else {
        setIsAdmin(false)
      }
    } catch (error) {
      console.error('Error checking auth status:', error)
      setUser(null)
      setIsAdmin(false)
    } finally {
      setAuthLoading(false)
    }
  }

  // Initialize app
  useEffect(() => {
    checkAuthStatus()
    loadGames()

    // Listen for auth changes
    const { data: { subscription } } = authService.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN') {
        setUser(session?.user || null)
        if (session?.user) {
          const adminStatus = await adminService.isAdmin()
          setIsAdmin(adminStatus)
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setIsAdmin(false)
      }
    })

    return () => subscription?.unsubscribe()
  }, [])

  // Handle authentication success
  const handleAuthSuccess = async (authenticatedUser) => {
    setUser(authenticatedUser)
    const adminStatus = await adminService.isAdmin()
    setIsAdmin(adminStatus)
  }

  // Handle sign out
  const handleSignOut = async () => {
    try {
      await authService.signOut()
      setUser(null)
      setIsAdmin(false)
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  // Handle new game addition
  const handleGameAdded = (newGame) => {
    setGames(prev => [newGame, ...prev])
    setShowUploadModal(false)
  }

  // Handle game deletion
  const handleGameDeleted = (gameId) => {
    setGames(prev => prev.filter(game => game.id !== gameId))
  }

  // Handle game play
  const handlePlayGame = (game) => {
    setSelectedGame(game)
    setIsGamePlayerOpen(true)
  }

  // Handle game player close
  const handleCloseGamePlayer = () => {
    setIsGamePlayerOpen(false)
    setSelectedGame(null)
  }

  // Filter games based on category and search
  useEffect(() => {
    let filtered = games
    
    if (selectedCategory !== "All") {
      filtered = filtered.filter(game => game.category === selectedCategory)
    }
    
    if (searchQuery) {
      filtered = filtered.filter(game => 
        game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        game.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    
    setFilteredGames(filtered)
  }, [games, selectedCategory, searchQuery])

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm bg-black/20 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.div 
              className="flex items-center space-x-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Gamepad2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">GameHub</h1>
                <p className="text-sm text-gray-400">Ultimate Gaming Platform</p>
              </div>
            </motion.div>

            <div className="flex items-center space-x-4">
              {/* Admin Add Game Button */}
              {isAdmin && (
                <Button
                  onClick={() => setShowUploadModal(true)}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Game
                </Button>
              )}

              {/* User Authentication */}
              {user ? (
                <div className="flex items-center space-x-3">
                  {isAdmin && (
                    <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
                      <Shield className="w-3 h-3 mr-1" />
                      Admin
                    </Badge>
                  )}
                  <Button
                    variant="outline"
                    onClick={handleSignOut}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => setShowAuthModal(true)}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  <User className="w-4 h-4 mr-2" />
                  Sign In
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <motion.section 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-5xl font-bold text-white mb-4">
            Discover Amazing Games
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Play, save your progress, and explore a world of incredible gaming experiences
          </p>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <motion.div variants={itemVariants}>
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                <CardContent className="p-6 text-center">
                  <Zap className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                  <h3 className="text-2xl font-bold text-white">50+</h3>
                  <p className="text-gray-400">Games Available</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                <CardContent className="p-6 text-center">
                  <Trophy className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                  <h3 className="text-2xl font-bold text-white">1M+</h3>
                  <p className="text-gray-400">Games Played</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                <CardContent className="p-6 text-center">
                  <Clock className="w-8 h-8 text-green-400 mx-auto mb-2" />
                  <h3 className="text-2xl font-bold text-white">24/7</h3>
                  <p className="text-gray-400">Always Available</p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.section>

        {/* Search and Filters */}
        <motion.section 
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search games..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className={
                  selectedCategory === category
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    : "border-white/20 text-gray-300 hover:bg-white/10"
                }
              >
                {category}
              </Button>
            ))}
          </div>
        </motion.section>

        {/* Games Grid */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  variants={itemVariants}
                  className="animate-pulse"
                >
                  <Card className="bg-white/5 border-white/10">
                    <div className="h-48 bg-white/10 rounded-t-lg" />
                    <CardHeader>
                      <div className="h-4 bg-white/10 rounded w-3/4" />
                      <div className="h-3 bg-white/10 rounded w-1/2" />
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <AnimatePresence>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    onPlay={handlePlayGame}
                    onDelete={handleGameDeleted}
                    isAdmin={isAdmin}
                    itemVariants={itemVariants}
                  />
                ))}
              </div>
            </AnimatePresence>
          )}

          {!isLoading && filteredGames.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <Gamepad2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-300 mb-2">No games found</h3>
              <p className="text-gray-400">
                {searchQuery || selectedCategory !== "All"
                  ? "Try adjusting your search or filter criteria"
                  : "No games available yet"}
              </p>
            </motion.div>
          )}
        </motion.section>
      </main>

      {/* Modals */}
      <Auth
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {isAdmin && (
        <GameUpload
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onGameAdded={handleGameAdded}
        />
      )}

      <GamePlayer
        isOpen={isGamePlayerOpen}
        game={selectedGame}
        onClose={handleCloseGamePlayer}
      />
    </div>
  )
}

export default App

