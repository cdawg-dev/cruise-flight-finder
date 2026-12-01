"use client";

import React, { useState } from "react";
import { X, Copy, Check, Code, ExternalLink } from "lucide-react";

interface EmbedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmbedModal: React.FC<EmbedModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentOrigin = typeof window !== "undefined" ? window.location.origin : "https://cruise-deals.pakiki.net";
  const embedCode = `<iframe 
  id="pakiki-cruise-deals-iframe" 
  src="${currentOrigin}?embed=true" 
  width="100%" 
  height="980" 
  frameborder="0" 
  scrolling="yes" 
  style="border:none; border-radius:16px; box-shadow:0 4px 20px rgba(0,0,0,0.05); overflow:hidden;"
  allow="clipboard-write"
></iframe>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
            <Code className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Embed on travel.pakiki.net</h3>
            <p className="text-xs text-slate-500">Add this interactive tool to any WordPress post or page</p>
          </div>
        </div>

        <div className="mt-4">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
            WordPress Custom HTML Embed Code
          </label>
          <div className="relative">
            <pre className="bg-slate-900 text-slate-100 text-xs p-3.5 rounded-xl overflow-x-auto font-mono leading-relaxed border border-slate-800">
              {embedCode}
            </pre>
            <button
              onClick={handleCopy}
              className={`absolute top-2.5 right-2.5 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
                copied
                  ? "bg-emerald-600 text-white"
                  : "bg-white text-slate-800 hover:bg-slate-100"
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied!" : "Copy Code"}</span>
            </button>
          </div>
        </div>

        {/* Steps for WordPress */}
        <div className="mt-5 bg-sky-50/70 border border-sky-100 rounded-xl p-3.5 text-xs text-slate-600 space-y-1.5">
          <div className="font-bold text-sky-900">How to install in WordPress:</div>
          <ol className="list-decimal list-inside space-y-1 text-slate-600 pl-1">
            <li>Edit any post or page in your WordPress admin.</li>
            <li>Add a <strong>Custom HTML</strong> block.</li>
            <li>Paste the iframe code snippet above and click <strong>Save / Update</strong>.</li>
            <li>The tool will automatically adapt to your theme's layout.</li>
          </ol>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
