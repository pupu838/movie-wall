// ========================================
// 主入口 — 路由控制
// ========================================

import { getMovieCount } from './store/movieStore.js';
import { renderWizard } from './pages/wizard.js';
import { renderWall } from './pages/wall.js';

const app = document.getElementById('app');

function route() {
  const hash = window.location.hash;
  if (hash === '#wall') {
    renderWall(app, () => {
      window.location.hash = '#wizard';
      route();
    });
  } else if (hash === '#wizard') {
    renderWizard(app, () => {
      window.location.hash = '#wall';
      route();
    });
  } else {
    if (getMovieCount() > 0) {
      window.location.hash = '#wall';
      route();
    } else {
      renderWelcome();
    }
  }
}

function renderWelcome() {
  app.innerHTML = `
    <div class="welcome-screen">
      <h1>我的电影墙</h1>
      <p>
        使用 <strong>Huffman Selection 算法</strong>智能导入你看过的电影。<br>
        只需 50-80 次点击，即可完成 300+ 部电影的导入。
      </p>
      <div class="welcome-stats">
        <div class="welcome-stat">
          <div class="number">4</div>
          <div class="label">导入步骤</div>
        </div>
        <div class="welcome-stat">
          <div class="number">~80</div>
          <div class="label">次点击搞定</div>
        </div>
        <div class="welcome-stat">
          <div class="number">5-10</div>
          <div class="label">分钟完成</div>
        </div>
      </div>
      <div style="display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center;">
        <button class="btn btn-primary btn-lg" id="start-wizard">🚀 开始导入</button>
      </div>
      <div style="margin-top: 3rem; color: var(--text-dim); font-size: 0.8rem;">
        <p>步骤 1: 排除不看的类型 → 步骤 2: 系列批量导入 → 步骤 3: 年份扫描 → 步骤 4: 搜索补漏</p>
      </div>
    </div>
  `;

  app.querySelector('#start-wizard').addEventListener('click', () => {
    window.location.hash = '#wizard';
    route();
  });
}

// Listen for hash changes
window.addEventListener('hashchange', route);

// Initial route
route();
