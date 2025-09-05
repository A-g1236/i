import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog.jsx'
import { ArrowLeft, Maximize2, Minimize2, Save, RotateCcw, Star, Clock, Users } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { progressService } from '@/lib/supabase.js'

export function GamePlayer({ game, isOpen, onClose, onRatingUpdate }) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [gameProgress, setGameProgress] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState(null) // 'success', 'error', null
  const [playTime, setPlayTime] = useState(0)
  const iframeRef = useRef(null)
  const playTimeRef = useRef(null)

  // Load saved progress when game opens
  useEffect(() => {
    if (isOpen && game) {
      loadGameProgress()
      startPlayTimer()
    } else {
      stopPlayTimer()
    }

    return () => stopPlayTimer()
  }, [isOpen, game])

  const startPlayTimer = () => {
    playTimeRef.current = setInterval(() => {
      setPlayTime(prev => prev + 1)
    }, 1000)
  }

  const stopPlayTimer = () => {
    if (playTimeRef.current) {
      clearInterval(playTimeRef.current)
      playTimeRef.current = null
    }
  }

  const loadGameProgress = async () => {
    try {
      const progress = await progressService.loadProgress(game.id)
      if (progress) {
        setGameProgress(progress)
        // Send progress to game iframe if it supports it
        sendMessageToGame('loadProgress', progress)
      }
    } catch (error) {
      console.error('Error loading progress:', error)
    }
  }

  const saveGameProgress = async () => {
    setIsSaving(true)
    setSaveStatus(null)

    try {
      // Request current game state from the iframe
      sendMessageToGame('getGameState')
      
      // For demo purposes, we'll save basic progress data
      const progressData = {
        playTime: playTime,
        lastSaved: new Date().toISOString(),
        level: gameProgress?.level || 1,
        score: gameProgress?.score || 0
      }

      await progressService.saveProgress(game.id, progressData)
      setGameProgress(progressData)
      setSaveStatus('success')
      
      setTimeout(() => setSaveStatus(null), 3000)
    } catch (error) {
      console.error('Error saving progress:', error)
      setSaveStatus('error')
      setTimeout(() => setSaveStatus(null), 3000)
    } finally {
      setIsSaving(false)
    }
  }

  const sendMessageToGame = (type, data = null) => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type,
        data,
        source: 'gamehub'
      }, '*')
    }
  }

  const resetGame = () => {
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src // Reload iframe
    }
    setPlayTime(0)
    setGameProgress(null)
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  if (!game) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className={`${
          isFullscreen 
            ? 'w-screen h-screen max-w-none max-h-none m-0 rounded-none' 
            : 'sm:max-w-[90vw] sm:max-h-[90vh]'
        } bg-gradient-to-br from-slate-900 to-purple-900 border-purple-500/30 text-white p-0 overflow-hidden transition-all duration-300`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-black/20 backdrop-blur-sm border-b border-white/10">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div>
              <h2 className="text-xl font-bold text-white">{game.title}</h2>
              <div className="flex items-center space-x-4 text-sm text-gray-300">
                <Badge variant="secondary" className="bg-purple-500/20 text-purple-300">
                  {game.category}
                </Badge>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{formatTime(playTime)}</span>
                </div>
                {gameProgress && (
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span>Level {gameProgress.level}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <AnimatePresence>
              {saveStatus && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className={`px-3 py-1 rounded-full text-sm ${
                    saveStatus === 'success' 
                      ? 'bg-green-500/20 text-green-300 border border-green-500/30' 
                      : 'bg-red-500/20 text-red-300 border border-red-500/30'
                  }`}
                >
                  {saveStatus === 'success' ? 'Progress Saved!' : 'Save Failed'}
                </motion.div>
              )}
            </AnimatePresence>

            <Button
              variant="ghost"
              size="sm"
              onClick={saveGameProgress}
              disabled={isSaving}
              className="text-white hover:bg-white/10"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save'}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={resetGame}
              className="text-white hover:bg-white/10"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={toggleFullscreen}
              className="text-white hover:bg-white/10"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Game Content */}
        <div className={`${isFullscreen ? 'h-[calc(100vh-80px)]' : 'h-[70vh]'} relative`}>
          {game.game_file_url ? (
            <iframe
              ref={iframeRef}
              src={game.game_file_url}
              className="w-full h-full border-0"
              title={game.title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              onLoad={() => {
                // Send initial data to game
                setTimeout(() => {
                  if (gameProgress) {
                    sendMessageToGame('loadProgress', gameProgress)
                  }
                }, 1000)
              }}
            />
          ) : (
            <div className="flex items-center justify-center h-full bg-gradient-to-br from-purple-500/20 to-pink-500/20">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl font-bold text-white">?</span>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Game Not Available</h3>
                <p className="text-gray-300">This game file is not accessible or hasn't been uploaded yet.</p>
              </div>
            </div>
          )}
        </div>

        {/* Game Info Sidebar (only in windowed mode) */}
        {!isFullscreen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-black/10 backdrop-blur-sm border-t border-white/10"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-3">
                  <div className="flex items-center space-x-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <div>
                      <p className="text-sm text-gray-300">Rating</p>
                      <p className="font-semibold text-white">{game.rating || "New"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-3">
                  <div className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-blue-400" />
                    <div>
                      <p className="text-sm text-gray-300">Plays</p>
                      <p className="font-semibold text-white">{game.plays || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-3">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-green-400" />
                    <div>
                      <p className="text-sm text-gray-300">Session</p>
                      <p className="font-semibold text-white">{formatTime(playTime)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-300 mb-2">Description</h4>
              <p className="text-sm text-gray-400">{game.description}</p>
            </div>
          </motion.div>
        )}
      </DialogContent>
    </Dialog>
  )
}

// Game Progress API for games to use
// Games can call these functions to interact with the platform
window.GameHubAPI = {
  saveProgress: (data) => {
    window.parent.postMessage({
      type: 'saveProgress',
      data,
      source: 'game'
    }, '*')
  },
  
  loadProgress: () => {
    window.parent.postMessage({
      type: 'requestProgress',
      source: 'game'
    }, '*')
  },
  
  updateScore: (score) => {
    window.parent.postMessage({
      type: 'updateScore',
      data: { score },
      source: 'game'
    }, '*')
  },
  
  levelUp: (level) => {
    window.parent.postMessage({
      type: 'levelUp',
      data: { level },
      source: 'game'
    }, '*')
  }
}

