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
    description: "Build your empire and conquer the world through strategy",
    category: "Strategy",
    thumbnail: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
    rating: 4.5,
    plays: 9870,
    lastPlayed: "1 week ago"
  },
  {
    id: 6,
    title: "Mystic Quest",
    description: "Embark on a magical journey filled with mysteries and magic",
    category: "RPG",
    thumbnail: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=300&fit=crop",
    rating: 4.8,
    plays: 18750,
    lastPlayed: "2 weeks ago"
  }
]

const categories = ["All", "Action", "Puzzle", "Adventure", "Racing", "Strategy", "RPG"]

function App() {
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [games, setGames] = useState([])
  const [filteredGames, setFilteredGames] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [useMockData, setUseMockData] = useState(true) // Toggle between mock and real data
  const [selectedGame, setSelectedGame] = useState(null)
  const [isGamePlayerOpen, setIsGamePlayerOpen] = useState(false)

  // Load games from Supabase or use mock data
  const loadGames = async () => {
    setIsLoading(true)
    try {
      if (useMockData) {
        // Use mock data for demonstration
        setTimeout(() => {
          setGames(mockGames)
          setIsLoading(false)
        }, 1500)
      } else {
        // Load from Supabase
        const supabaseGames = await gameService.getAllGames()
        setGames(supabaseGames)
        setIsLoading(false)
      }
    } catch (error) {
      console.error('Error loading games:', error)
      // Fallback to mock data
      setGames(mockGames)
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadGames()
  }, [useMockData])

  // Handle new game addition
  const handleGameAdded = (newGame) => {
    setGames(prev => [newGame, ...prev])
    setUseMockData(false) // Switch to real data when a game is added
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
  }, [selectedCategory, searchQuery, games])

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
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full mx-auto mb-4"
          />
          <h2 className="text-2xl font-bold text-white mb-2">Loading GameHub</h2>
          <p className="text-purple-200">Preparing your gaming experience...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="bg-black/20 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50"
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Gamepad2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  GameHub
                </h1>
                <p className="text-xs text-gray-400">Ultimate Gaming Platform</p>
              </div>
            </motion.div>
            
            <div className="flex items-center space-x-4">
              <GameUpload onGameAdded={handleGameAdded} />
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                <User className="w-4 h-4 mr-2" />
                Profile
              </Button>
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="container mx-auto px-6 py-12"
      >
        <div className="text-center mb-12">
          <motion.h2
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-5xl font-bold text-white mb-4"
          >
            Discover Amazing Games
          </motion.h2>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto"
          >
            Play, save your progress, and explore a world of incredible gaming experiences
          </motion.p>
          
          {/* Search Bar */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="relative max-w-md mx-auto"
          >
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search games..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/10 border-white/20 text-white placeholder-gray-400 focus:bg-white/20 transition-all duration-300"
            />
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          <Card className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-purple-500/30 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <Zap className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <h3 className="text-2xl font-bold text-white">50+</h3>
              <p className="text-gray-300">Games Available</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border-blue-500/30 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <Trophy className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <h3 className="text-2xl font-bold text-white">1M+</h3>
              <p className="text-gray-300">Games Played</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-500/30 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <Clock className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <h3 className="text-2xl font-bold text-white">24/7</h3>
              <p className="text-gray-300">Always Available</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.2 }}
          className="flex flex-wrap justify-center gap-3 mb-8"
        >
          {categories.map((category) => (
            <motion.div
              key={category}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Badge
                variant={selectedCategory === category ? "default" : "secondary"}
                className={`cursor-pointer px-4 py-2 text-sm transition-all duration-300 ${
                  selectedCategory === category
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25"
                    : "bg-white/10 text-gray-300 hover:bg-white/20"
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Badge>
            </motion.div>
          ))}
        </motion.div>

        {/* Games Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory + searchQuery}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredGames.map((game) => (
              <motion.div
                key={game.id}
                variants={itemVariants}
                whileHover={{ y: -5, scale: 1.02 }}
                className="group"
              >
                <Card className="bg-white/5 border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all duration-300 overflow-hidden">
                  <div className="relative">
                    {game.thumbnail_url || game.thumbnail ? (
                      <img
                        src={game.thumbnail_url || game.thumbnail}
                        alt={game.title}
                        className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                        <Gamepad2 className="w-16 h-16 text-purple-300" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-black/50 text-white">
                        {game.category}
                      </Badge>
                    </div>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileHover={{ opacity: 1, scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm"
                    >
                      <Button 
                        size="lg" 
                        className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                        onClick={() => handlePlayGame(game)}
                      >
                        <Play className="w-5 h-5 mr-2" />
                        Play Now
                      </Button>
                    </motion.div>
                  </div>
                  <CardHeader>
                    <CardTitle className="text-white group-hover:text-purple-300 transition-colors">
                      {game.title}
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                      {game.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span>{game.rating || "New"}</span>
                      </div>
                      <span>{game.plays ? game.plays.toLocaleString() : "0"} plays</span>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      Last played: {game.lastPlayed || game.last_played || "Never"}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {filteredGames.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <Gamepad2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No games found</h3>
            <p className="text-gray-500">Try adjusting your search or category filter</p>
          </motion.div>
        )}
      </motion.section>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.5 }}
        className="bg-black/20 backdrop-blur-lg border-t border-white/10 mt-20"
      >
        <div className="container mx-auto px-6 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Gamepad2 className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                GameHub
              </h3>
            </div>
            <p className="text-gray-400 mb-4">
              Your ultimate gaming platform - Play, Save, Enjoy
            </p>
            <p className="text-sm text-gray-500">
              © 2024 GameHub. Built with React & Supabase.
            </p>
          </div>
        </div>
      </motion.footer>

      {/* Game Player Modal */}
      <GamePlayer
        game={selectedGame}
        isOpen={isGamePlayerOpen}
        onClose={handleCloseGamePlayer}
      />
    </div>
  )
}

export default App

