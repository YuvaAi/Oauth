import React from 'react';
import { motion } from 'framer-motion';

const History: React.FC = () => {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <motion.div
        className="text-center px-8"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-4xl md:text-6xl font-light text-white mb-8">
          History
        </h1>
        <p className="text-xl text-gray-300 mb-8">
          Content history coming soon...
        </p>
        <div className="bg-gray-800 rounded-xl p-8 max-w-md mx-auto">
          <p className="text-gray-400">
            This section will show your content creation history and past campaigns.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default History;
