import React, { useState } from "react";
import { ChevronDown, ChevronUp, Copy } from "lucide-react";
import { motion } from "framer-motion";
import { generateMnemonic } from "bip39";

const MnemonicDisplay = () => {
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [mnemonicWords, setMnemonicWords] = useState(() =>
    generateMnemonic().split(" ")
  );

  const handleGenerate = () => {
    const newMnemonic = generateMnemonic().split(" ");
    setMnemonicWords(newMnemonic);
    setShowMnemonic(true);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="group flex flex-col items-center gap-4 cursor-pointer rounded-lg border border-primary/10 p-8 mx-3 "
    >
      <div className="flex w-full justify-between items-center`">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tighter">
          Your Secret Phrase
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowMnemonic(!showMnemonic)}
            className="text-sm bg-gray-500 text-white px-3 py-1 rounded"
          >
            {showMnemonic ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
          <button
            onClick={handleGenerate}
            className="text-sm bg-blue-500 text-white px-3 py-1 rounded"
          >
            Generate
          </button>
        </div>
      </div>

      {showMnemonic && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="flex flex-col w-full items-center justify-center"
          onClick={() => copyToClipboard(mnemonicWords.join(" "))}
        >
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 w-full items-center mx-auto my-8">
            {mnemonicWords.map((word, index) => (
              <p
                key={index}
                className="md:text-lg bg-foreground/5 hover:bg-foreground/10 transition-all duration-300 rounded-lg p-4"
              >
                {word}
              </p>
            ))}
          </div>
          <div className="text-sm md:text-base text-primary/50 flex w-full gap-2 items-center group-hover:text-primary/80 transition-all duration-300">
            <Copy className="size-4" /> Click Anywhere To Copy
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default MnemonicDisplay;
