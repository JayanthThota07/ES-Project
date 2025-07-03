
import React from "react";

const Navbar = () => {
  return (
    <nav className="flex justify-between items-center py-4border-t border-neutral-700 py-6 mt-auto">
      <div className="flex items-center gap-2 my-3">
        <div className="flex flex-col gap-4">
          <span className="tracking-tighter text-3xl font-semibold text-primary flex gap-2 items-center px-10">
            ES{" "}
            <span className="tracking-normal text-2xl font-semibold text-secondary">
              Wallet
            </span>
          </span>
        </div>
      </div>
  
      
    </nav>
  );
};

export default Navbar;


