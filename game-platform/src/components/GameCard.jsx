import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog.jsx'
import { Star, Play, Trash2, Gamepad2, AlertTriangle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { gameService } from '@/lib/supabase.js'

export function GameCard({ game, onPlay, onDelete, isAdmin, itemVariants }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const handleDelete = async () => {
    if (!isAdmin) return

    setIsDeleting(true)
    try {
      await gameService.deleteGame(game.id)
      onDelete(game.id)
      setShowDeleteDialog(false)
    } catch (error) {
      console.error('Error deleting game:', error)
      alert('Failed to delete game. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <motion.div
        layout
        variants={itemVariants}
        whileHover={{ y: -5, scale: 1.02 }}
        className="group relative"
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
            
            {/* Category Badge */}
            <div className="absolute top-4 right-4">
              <Badge className="bg-black/50 text-white">
                {game.category}
              </Badge>
            </div>

            {/* Admin Delete Button */}
            {isAdmin && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileHover={{ opacity: 1, scale: 1 }}
                className="absolute top-4 left-4"
              >
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowDeleteDialog(true)
                  }}
                  className="bg-red-500/80 hover:bg-red-600 backdrop-blur-sm"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            )}

            {/* Play Button Overlay */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileHover={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            >
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                onClick={() => onPlay(game)}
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 to-red-900 border-red-500/30 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-red-300">
              <AlertTriangle className="w-5 h-5" />
              <span>Delete Game</span>
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              Are you sure you want to delete "{game.title}"? This action cannot be undone and will remove the game for all users.
            </DialogDescription>
          </DialogHeader>

          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 my-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-red-300">
                <p className="font-medium">This will permanently:</p>
                <ul className="mt-1 list-disc list-inside space-y-1 text-red-400">
                  <li>Remove the game from the platform</li>
                  <li>Delete all associated game files</li>
                  <li>Remove all user progress data</li>
                </ul>
              </div>
            </div>
          </div>

          <DialogFooter className="space-x-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
              className="border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                  />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Game
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

