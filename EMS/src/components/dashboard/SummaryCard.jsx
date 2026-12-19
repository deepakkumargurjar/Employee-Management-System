
import React from "react";

const SummaryCard = ({ icon, text, number, color = "bg-teal-600" }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex items-center min-w-0 overflow-hidden">
      <div className={`${color} text-white text-2xl md:text-3xl p-5 flex items-center justify-center`}>
        {icon}
      </div>

      <div className="px-4 py-4 min-w-0">
        <p className="text-sm md:text-base text-gray-500 font-medium">
          {text}
        </p>
        <p className="text-xl md:text-2xl font-bold text-gray-800">
          {number}
        </p>
      </div>
    </div>
  );
};

export default SummaryCard;
