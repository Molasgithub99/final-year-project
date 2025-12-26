import React from 'react';
import { Bot, Mail, FileText, Shield } from 'lucide-react';

const Footer = () => (
  <footer className="bg-green-900 text-green-200 py-6">
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row justify-between items-center">
        {/* Logo and Tagline */}
        <div className="mb-6 md:mb-0 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start">
            <Bot className="h-6 w-6 mr-2 text-white" /> 
            <span className="font-bold text-lg">MalaBot</span>
          </div>
          <p className="text-xs mt-2 max-w-xs">Fighting malaria with AI-powered information and community support</p>
        </div>
        
        {/* Links Section */}
        <div className="mb-6 md:mb-0 text-center md:text-left">
          <h3 className="font-semibold mb-2 text-white text-sm">Quick Links</h3>
          <ul className="text-xs space-y-1">
            <li><a href="/faq" className="hover:text-white transition-colors duration-200">FAQ</a></li>
            <li><a href="/resources" className="hover:text-white transition-colors duration-200">Resources</a></li>
            <li><a href="/hospital" className="hover:text-white transition-colors duration-200">Find Healthcare</a></li>
            <li><a href="/chat" className="hover:text-white transition-colors duration-200">Chat with MalaBot</a></li>
          </ul>
        </div>
        
        {/* Copyright and Legal */}
        <div className="text-center md:text-right">
          <p className="text-xs">&copy; 2025 MalariaAI - A public health initiative</p>
          <div className="mt-3 flex flex-wrap justify-center md:justify-end space-x-4 text-xs">
            <a href="/privacy" className="flex items-center hover:text-white transition-colors duration-200">
              <Shield className="h-3 w-3 mr-1" />
              <span>Privacy</span>
            </a>
            <a href="/terms" className="flex items-center hover:text-white transition-colors duration-200">
              <FileText className="h-3 w-3 mr-1" />
              <span>Terms</span>
            </a>
            <a href="/contact" className="flex items-center hover:text-white transition-colors duration-200">
              <Mail className="h-3 w-3 mr-1" />
              <span>Contact</span>
            </a>
          </div>
        </div>
      </div>
      
      {/* Bottom Disclaimer */}
      <div className="mt-6 pt-4 border-t border-green-800 text-center">
        <p className="text-xs text-green-400">This service is not a substitute for professional medical advice. Always consult a healthcare provider for medical concerns.</p>
      </div>
    </div>
  </footer>
);

export default Footer;