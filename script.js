document.addEventListener('DOMContentLoaded', () => {
  setupCodeBlocks();
  setupThemeToggle();
  setupSmoothScroll();
});

function setupCodeBlocks() {
  document.querySelectorAll('.code-block').forEach(block => {
    const codeElement = block.querySelector('.code');
    const originalCode = codeElement.textContent;
    
    codeElement.dataset.original = originalCode;
    
    highlightCode(codeElement, originalCode);
  });
}

function highlightCode(codeElement, code) {
  const keywords = /\b(const|let|var|function|return|if|else|for|while|class|extends|constructor|super|static|new|this|import|export|from|async|await|try|catch|throw|typeof|instanceof|in|of|delete)\b/g;
  const strings = /(['"`])(?:(?!\1)[^\\]|\\.)*?\1/g;
  const numbers = /\b(\d+\.?\d*)\b/g;
  const comments = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g;

  let highlighted = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(comments, '<span class="comment">$1</span>')
    .replace(strings, '<span class="string">$&</span>')
    .replace(keywords, '<span class="keyword">$1</span>')
    .replace(numbers, '<span class="number">$1</span>');

  codeElement.innerHTML = highlighted;
}

function runCode(button) {
  const codeBlock = button.closest('.code-block');
  const codeElement = codeBlock.querySelector('.code');
  const outputElement = codeBlock.querySelector('.output');
  
  const code = codeElement.dataset.original;
  outputElement.textContent = '';
  
  const originalLog = console.log;
  const logs = [];
  
  console.log = (...args) => {
    logs.push(args.map(arg => {
      if (typeof arg === 'object') {
        try {
          return JSON.stringify(arg, null, 2);
        } catch (e) {
          return String(arg);
        }
      }
      return String(arg);
    }).join(' '));
  };
  
  try {
    const func = new Function(code);
    const returnValue = func();
    
    console.log = originalLog;
    
    if (logs.length > 0) {
      outputElement.textContent = logs.join('\n');
    } else if (returnValue !== undefined) {
      outputElement.textContent = String(returnValue);
    }
    
    outputElement.style.color = 'var(--success)';
  } catch (error) {
    console.log = originalLog;
    outputElement.textContent = 'Ошибка: ' + error.message;
    outputElement.style.color = 'var(--error)';
  }
  
  console.log = originalLog;
}

function setupThemeToggle() {
  const themeToggle = document.getElementById('themeToggle');
  const html = document.documentElement;
  
  const savedTheme = localStorage.getItem('theme') || 'dark';
  html.setAttribute('data-theme', savedTheme);
  
  themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });
}

function setupSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

window.addEventListener('scroll', () => {
  const nav = document.querySelector('header');
  if (window.scrollY > 100) {
    nav.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)';
  } else {
    nav.style.boxShadow = 'none';
  }
});
