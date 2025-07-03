import { useState } from 'react';
import MnemonicDisplay from './component/Generatemnemomics';
import Navbar from './component/Navbar';
import './App.css';
import WalletGenerator from './component/WalletGenrator';
import Footer from './component/Footer';
import  Toaster  from './component/ui/toster'; 

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-900 text-white">
    
      <Toaster position="top-center" richColors />
      
      <Navbar />
      <main className="flex-grow">
        <MnemonicDisplay />
        <WalletGenerator />
      </main>
      <Footer />
    </div>
  );
}

export default App;
