/* Safe Markdown rendering and LaTeX typesetting for NexaMind chat. */
(function () {
  if (typeof window.renderMarkdown === 'function') {
    window.renderMarkdown = function (markdown) {
      if (!markdown) return '';
      const source = String(markdown);
      const html = window.marked
        ? window.marked.parse(source, { gfm: true, breaks: true })
        : '<p>' + source.replace(/[&<>"']/g, function (c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
          }).replace(/\n/g, '<br>') + '</p>';
      return window.DOMPurify ? window.DOMPurify.sanitize(html) : html;
    };
  }

  function typesetChat() {
    const target = document.getElementById('chat-messages-container');
    if (!target || !window.MathJax || !window.MathJax.typesetPromise) return;
    window.MathJax.typesetClear && window.MathJax.typesetClear([target]);
    window.MathJax.typesetPromise([target]).catch(function () {});
  }

  function observeChat() {
    const target = document.getElementById('chat-messages-container');
    if (!target || !window.MutationObserver) return;
    let scheduled = false;
    const observer = new MutationObserver(function () {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(function () {
        scheduled = false;
        typesetChat();
      });
    });
    observer.observe(target, { childList: true, subtree: true, characterData: true });
    typesetChat();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observeChat, { once: true });
  } else {
    observeChat();
  }
})();
