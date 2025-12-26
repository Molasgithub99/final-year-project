
import React, { useState } from 'react';
import faqData from '../data/FaqData';

const FAQView = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <h2 className="text-xl sm:text-2xl font-bold text-green-800 mb-4 sm:mb-6">
        Frequently Asked Questions About Malaria
      </h2>
      
      <div className="space-y-3 sm:space-y-4">
        {faqData.map((faq, index) => (
          <div 
            key={index} 
            className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
          >
            <button
              onClick={() => toggleFAQ(index)}
              className="w-full bg-green-50 p-3 sm:p-4 border-b flex justify-between items-center text-left focus:outline-none"
              aria-expanded={openIndex === index}
              aria-controls={`faq-answer-${index}`}
            >
              <h3 className="text-base sm:text-lg font-semibold text-green-800">{faq.question}</h3>
              <svg 
                className={`w-5 h-5 text-green-700 transform transition-transform duration-200 ${openIndex === index ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            
            <div 
              id={`faq-answer-${index}`}
              className={`bg-white overflow-hidden transition-all duration-200 ${openIndex === index ? 'max-h-96' : 'max-h-0'}`}
            >
              <div className="p-3 sm:p-4 text-sm sm:text-base text-gray-700">
                {faq.answer}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQView;


