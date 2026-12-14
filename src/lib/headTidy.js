// Removes whitespace-only text nodes from <head> before React hydrates the document.
//
// React hydrates the whole <html>, so any node in <head> that React didn't render is a hydration
// mismatch. Netlify injects "\n<!-- This site is hosted on Netlify … -->" after <meta charSet>:
// the comment is harmless, but the newline is a text node React doesn't expect. In React 18 the
// recovery then fails (minified error #329), hydration never finishes and no client effect runs:
// no scroll reveal, typewriter or clay cursor until something re-renders. Runs inline in <head>
// (layout.js), after the injected nodes and before React starts.
export const HEAD_TIDY = `(function(){try{var n=document.head.firstChild;while(n){var next=n.nextSibling;if(n.nodeType===3&&!/\\S/.test(n.data))n.remove();n=next}}catch(e){}})();`;
