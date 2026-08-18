import React from 'react';

export function parseInline(text) {
  if (!text) return null;
  
  const elements = [];
  let remaining = text;
  let keyCounter = 0;
  
  while (remaining.length > 0) {
    // Find the first occurrence of bold (** ... **), light bold (* ... *), inline code (` ... `), or standard links ([text](url))
    const boldMatch = remaining.match(/\*\*(.*?)\*\*/);
    const codeMatch = remaining.match(/`(.*?)`/);
    const linkMatch = remaining.match(/\[(.*?)\]\((.*?)\)/);
    
    const boldIndex = boldMatch ? remaining.indexOf(boldMatch[0]) : -1;
    const codeIndex = codeMatch ? remaining.indexOf(codeMatch[0]) : -1;
    const linkIndex = linkMatch ? remaining.indexOf(linkMatch[0]) : -1;
    
    const indices = [
      { type: 'bold', index: boldIndex, match: boldMatch },
      { type: 'code', index: codeIndex, match: codeMatch },
      { type: 'link', index: linkIndex, match: linkMatch }
    ].filter(item => item.index !== -1);
    
    if (indices.length === 0) {
      elements.push(remaining);
      break;
    }
    
    // Sort to find the first formatting match in the string
    indices.sort((a, b) => a.index - b.index);
    const first = indices[0];
    
    // Push standard text preceding the formatted match
    if (first.index > 0) {
      elements.push(remaining.substring(0, first.index));
    }
    
    const elementKey = `inline-${keyCounter++}-${remaining.length}`;
    if (first.type === 'bold') {
      elements.push(
        <strong key={elementKey} className="font-bold text-slate-900 dark:text-slate-800">
          {first.match[1]}
        </strong>
      );
    } else if (first.type === 'code') {
      elements.push(
        <code key={elementKey} className="bg-slate-100 text-red-600 px-1 py-0.5 rounded text-xs font-mono">
          {first.match[1]}
        </code>
      );
    } else if (first.type === 'link') {
      elements.push(
        <a 
          key={elementKey} 
          href={first.match[2]} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-emerald-700 font-semibold hover:underline"
        >
          {first.match[1]}
        </a>
      );
    }
    
    remaining = remaining.substring(first.index + first.match[0].length);
  }
  
  return elements;
}

export default function Markdown({ text, className = '' }) {
  if (!text) return null;

  const lines = text.split(/\r?\n/);
  const blocks = [];
  let currentList = null;

  const pushCurrentList = () => {
    if (currentList && currentList.length > 0) {
      blocks.push(
        <ul key={`list-${blocks.length}`} className="list-disc pl-5 my-3.5 space-y-1.5 text-slate-600">
          {currentList}
        </ul>
      );
      currentList = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. Headers
    if (trimmed.startsWith('### ')) {
      pushCurrentList();
      blocks.push(
        <h4 key={`h3-${i}`} className="text-sm font-bold text-emerald-800 uppercase mt-5 mb-2 tracking-wide">
          {parseInline(trimmed.substring(4))}
        </h4>
      );
    } else if (trimmed.startsWith('## ')) {
      pushCurrentList();
      blocks.push(
        <h3 key={`h2-${i}`} className="text-base font-black text-slate-800 mt-5.5 mb-2.5">
          {parseInline(trimmed.substring(3))}
        </h3>
      );
    } else if (trimmed.startsWith('# ')) {
      pushCurrentList();
      blocks.push(
        <h2 key={`h1-${i}`} className="text-lg font-black text-slate-900 mt-6 mb-3">
          {parseInline(trimmed.substring(2))}
        </h2>
      );
    }
    // 2. Blockquotes
    else if (trimmed.startsWith('> ')) {
      pushCurrentList();
      blocks.push(
        <blockquote key={`quote-${i}`} className="border-l-4 border-emerald-500 pl-4 py-1.5 my-3 bg-emerald-50/10 italic text-slate-650 text-sm">
          {parseInline(trimmed.substring(2))}
        </blockquote>
      );
    }
    // 3. Horizontal rules
    else if (trimmed === '---') {
      pushCurrentList();
      blocks.push(<hr key={`hr-${i}`} className="my-4 border-slate-100" />);
    }
    // 4. List Items (* or - or numbered like "1. ")
    else if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      const content = trimmed.substring(2);
      if (!currentList) {
        currentList = [];
      }
      currentList.push(
        <li key={`li-${i}`} className="leading-relaxed">
          {parseInline(content)}
        </li>
      );
    }
    // 5. Empty line representing paragraph transition
    else if (trimmed === '') {
      pushCurrentList();
    }
    // 6. Regular Paragraph or numbered lists if any (which we can keep in standard paragraphs)
    else {
      pushCurrentList();
      blocks.push(
        <p key={`p-${i}`} className="mb-3 leading-relaxed text-slate-650">
          {parseInline(line)}
        </p>
      );
    }
  }

  // Final list flush
  pushCurrentList();

  return <div className={`prose-sm max-w-none text-slate-600 ${className}`}>{blocks}</div>;
}
