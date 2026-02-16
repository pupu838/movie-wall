// ========================================
// 导入向导页面（4步 Huffman Selection）
// ========================================

import { renderGenreExclusion } from '../components/genreExclusion.js';
import { renderSeriesBatch } from '../components/seriesBatch.js';
import { renderYearRegionScan } from '../components/yearRegionScan.js';
import { renderSearchFallback } from '../components/searchFallback.js';
import { getMovieCount } from '../store/movieStore.js';

const STEPS = [
  { num: 1, label: '排除类型', render: renderGenreExclusion },
  { num: 2, label: '系列导入', render: renderSeriesBatch },
  { num: 3, label: '年份扫描', render: renderYearRegionScan },
  { num: 4, label: '搜索补漏', render: renderSearchFallback },
];

export function renderWizard(appEl, onFinish) {
  let currentStep = 0;

  function render() {
    const step = STEPS[currentStep];
    appEl.innerHTML = `
      <div class="wizard">
        <div class="wizard-header">
          <div class="wizard-header-inner">
            <div class="wizard-title">🎬 智能导入向导</div>
            <div class="wizard-steps">
              ${STEPS.map((s, i) => `
                ${i > 0 ? `<div class="wizard-step-line ${i <= currentStep ? 'done' : ''}"></div>` : ''}
                <div class="wizard-step-dot ${i === currentStep ? 'active' : i < currentStep ? 'done' : ''}">${i < currentStep ? '✓' : s.num}</div>
              `).join('')}
            </div>
            <div class="wizard-counter">
              已添加 <strong id="wizard-count">${getMovieCount()}</strong> 部
            </div>
          </div>
        </div>
        <div class="wizard-body" id="wizard-content"></div>
        <div class="wizard-footer">
          <div class="wizard-footer-inner">
            <button class="btn btn-secondary" id="wizard-prev" ${currentStep === 0 ? 'disabled style="opacity:0.4;pointer-events:none"' : ''}>
              ← 上一步
            </button>
            <span style="color:var(--text-dim); font-size:0.85rem;">
              步骤 ${currentStep + 1} / ${STEPS.length} · ${step.label}
            </span>
            ${currentStep === STEPS.length - 1 ? `
              <button class="btn btn-success" id="wizard-finish">🎉 进入电影墙</button>
            ` : `
              <button class="btn btn-primary" id="wizard-next">下一步 →</button>
            `}
          </div>
        </div>
      </div>
    `;

    const contentEl = appEl.querySelector('#wizard-content');
    const countEl = appEl.querySelector('#wizard-count');

    const updateCount = () => {
      countEl.textContent = getMovieCount();
    };

    // Render step content
    step.render(contentEl, updateCount);

    // Navigation
    const prevBtn = appEl.querySelector('#wizard-prev');
    const nextBtn = appEl.querySelector('#wizard-next');
    const finishBtn = appEl.querySelector('#wizard-finish');

    if (prevBtn && currentStep > 0) {
      prevBtn.addEventListener('click', () => {
        currentStep--;
        render();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        currentStep++;
        render();
      });
    }

    if (finishBtn) {
      finishBtn.addEventListener('click', () => {
        if (onFinish) onFinish();
      });
    }
  }

  render();
}
