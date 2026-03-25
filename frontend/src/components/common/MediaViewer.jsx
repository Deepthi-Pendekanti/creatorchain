import { motion } from 'framer-motion'
import { X, Volume2, VolumeX } from 'lucide-react'
import { useState } from 'react'

export default function MediaViewer({ content, onClose }) {
  const [isMuted, setIsMuted] = useState(false)

  if (!content) return null

  const isImage = content.fileType === 'image'
  const isVideo = content.fileType === 'video'
  const isAudio = content.fileType === 'audio'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative max-w-4xl w-full h-[80vh] bg-dark-800 rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full transition-all"
        >
          <X size={24} className="text-white" />
        </button>

        {/* Media Content */}
        <div className="w-full h-full flex flex-col">
          {/* Media Display */}
          <div className="flex-1 flex items-center justify-center bg-black overflow-hidden relative">
            {isImage && (
              <img
                src={content.image || content.thumbnail}
                alt={content.title}
                className="max-w-full max-h-full object-contain"
              />
            )}

            {isVideo && (
              <video
                src={content.ipfsHash || content.image}
                controls
                autoPlay
                muted={isMuted}
                className="max-w-full max-h-full object-contain"
              />
            )}

            {isAudio && (
              <div className="flex flex-col items-center justify-center w-full h-full gap-6">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                  <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M18 3a1 1 0 00-1.196-.15l-16 10a1 1 0 000 1.696l16 10A1 1 0 0018 17V3z" />
                  </svg>
                </div>
                <audio
                  src={content.ipfsHash || content.image}
                  controls
                  autoPlay
                  muted={isMuted}
                  className="w-full max-w-md"
                />
              </div>
            )}

            {/* Mute Button */}
            {(isAudio || isVideo) && (
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="absolute top-4 left-4 p-2 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full transition-all"
              >
                {isMuted ? (
                  <VolumeX size={20} className="text-white" />
                ) : (
                  <Volume2 size={20} className="text-white" />
                )}
              </button>
            )}
          </div>

          {/* Content Info */}
          <div className="bg-dark-700 p-6 border-t border-white border-opacity-10">
            <h2 className="text-2xl font-bold text-white mb-2">{content.title}</h2>
            <p className="text-gray-400 mb-4">{content.description}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Creator</p>
                <p className="text-sm font-bold text-white truncate">{content.creator}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Category</p>
                <p className="text-sm font-bold text-white capitalize">{content.category}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Views</p>
                <p className="text-sm font-bold text-white">{content.views?.toLocaleString() || 0}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Price</p>
                <p className="text-sm font-bold text-blue-400">{content.price || content.licensePrice} ETH</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
