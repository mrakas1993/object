const GameState = {
  xp: 0,
  level: 1,
  completedChapters: [],
  
  xpThresholds: [0, 50, 125, 225, 375, 575],
  
  init() {
    const saved = localStorage.getItem('gameState');
    if (saved) {
      const data = JSON.parse(saved);
      this.xp = data.xp || 0;
      this.level = data.level || 1;
      this.completedChapters = data.completedChapters || [];
    }
    this.updateUI();
  },
  
  save() {
    localStorage.setItem('gameState', JSON.stringify({
      xp: this.xp,
      level: this.level,
      completedChapters: this.completedChapters
    }));
  },
  
  addXP(amount) {
    if (this.xp >= 575) return;
    
    this.xp += amount;
    this.level = this.calculateLevel();
    this.save();
    this.updateUI();
    this.animateXP(amount);
  },
  
  calculateLevel() {
    if (this.xp >= 375) return 5;
    if (this.xp >= 225) return 4;
    if (this.xp >= 125) return 3;
    if (this.xp >= 50) return 2;
    return 1;
  },
  
  markChapterComplete(chapterId) {
    if (!this.completedChapters.includes(chapterId)) {
      this.completedChapters.push(chapterId);
      this.save();
    }
  },
  
  updateUI() {
    const xpDisplay = document.getElementById('xpDisplay');
    const levelDisplay = document.getElementById('levelDisplay');
    const mainProgress = document.getElementById('mainProgress');
    const progressPercent = document.getElementById('progressPercent');
    
    if (xpDisplay) xpDisplay.textContent = this.xp + ' XP';
    if (levelDisplay) levelDisplay.textContent = 'Уровень ' + this.level;
    
    const progress = Math.min((this.xp / 575) * 100, 100);
    if (mainProgress) mainProgress.style.width = progress + '%';
    if (progressPercent) progressPercent.textContent = Math.round(progress) + '%';
  },
  
  animateXP(amount) {
    const xpDisplay = document.getElementById('xpDisplay');
    if (!xpDisplay) return;
    
    xpDisplay.style.transform = 'scale(1.3)';
    xpDisplay.style.color = '#ffd700';
    
    setTimeout(() => {
      xpDisplay.style.transform = 'scale(1)';
      xpDisplay.style.color = '';
    }, 300);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  GameState.init();
  setupCodeBlocks();
  setupThemeToggle();
  setupSmoothScroll();
  
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('Сбросить весь прогресс? Это действие нельзя отменить.')) {
      resetProgress();
    }
  });
});

function setupCodeBlocks() {
  document.querySelectorAll('.code-block').forEach(block => {
    const codeElement = block.querySelector('.code');
    if (!codeElement) return;
    
    const originalCode = codeElement.textContent;
    codeElement.dataset.original = originalCode;
    highlightCode(codeElement, originalCode);
    
    const runBtn = block.querySelector('.run-btn');
    if (runBtn) {
      runBtn.addEventListener('click', function() {
        runCode(this);
      });
    }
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
    .replace(/>/g, '&gt;');

  codeElement.innerHTML = highlighted;
}

function runCode(button) {
  const codeBlock = button.closest('.code-block');
  const codeElement = codeBlock.querySelector('.code');
  const outputElement = codeBlock.querySelector('.output');
  
  if (!codeElement || !outputElement) return;
  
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
    
    const bossChallenge = codeBlock.closest('.boss-challenge');
    if (bossChallenge && !button.dataset.rewarded) {
      button.dataset.rewarded = 'true';
      button.textContent = '✓ Выполнено!';
      button.style.background = 'var(--success)';
      markBossComplete(bossChallenge);
      
      const chapterId = bossChallenge.dataset.chapter;
      let xpReward = 0;
      switch(chapterId) {
        case 'objects': xpReward = 50; break;
        case 'nested': xpReward = 75; break;
        case 'methods': xpReward = 100; break;
        case 'classes': xpReward = 150; break;
        case 'prototypes': xpReward = 200; break;
      }
      
      if (xpReward > 0) {
        setTimeout(() => {
          GameState.addXP(xpReward);
          GameState.markChapterComplete(chapterId);
        }, 500);
      }
    }
  } catch (error) {
    console.log = originalLog;
    outputElement.textContent = 'Ошибка: ' + error.message;
    outputElement.style.color = 'var(--error)';
  }
  
  console.log = originalLog;
}

function resetProgress() {
  localStorage.removeItem('gameState');
  location.reload();
}

function markBossComplete(challenge) {
  const btn = challenge.querySelector('.run-btn');
  if (btn && !btn.dataset.rewarded) {
    btn.textContent = '✓ Выполнено!';
    btn.style.background = 'var(--success)';
    btn.dataset.rewarded = 'true';
  }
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
    nav.style.boxShadow = '0 4px 20px rgba(124, 92, 255, 0.3)';
  } else {
    nav.style.boxShadow = 'none';
  }
});