// 状态管理
const state = {
  currentStep: 1,
  totalSteps: 6
};

// DOM 元素
const elements = {
  form: document.getElementById('nameForm'),
  steps: document.querySelectorAll('.step'),
  progress: document.getElementById('progress'),
  currentStepEl: document.getElementById('currentStep'),
  prevBtn: document.getElementById('prevBtn'),
  nextBtn: document.getElementById('nextBtn'),
  submitBtn: document.getElementById('submitBtn'),
  resultSection: document.getElementById('resultSection'),
  resultContent: document.getElementById('resultContent'),
  restartBtn: document.getElementById('restartBtn'),
  loading: document.getElementById('loading'),
  charCount: document.getElementById('charCount'),
  extra: document.getElementById('extra')
};

// 初始化
function init() {
  updateUI();
  bindEvents();
}

// 绑定事件
function bindEvents() {
  elements.prevBtn.addEventListener('click', prevStep);
  elements.nextBtn.addEventListener('click', nextStep);
  elements.submitBtn.addEventListener('click', submitForm);
  elements.restartBtn.addEventListener('click', restart);
  elements.extra.addEventListener('input', updateCharCount);

  // 回车键导航
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
      if (state.currentStep < state.totalSteps) {
        nextStep();
      } else if (elements.submitBtn.style.display !== 'none') {
        submitForm();
      }
    }
  });
}

// 更新UI
function updateUI() {
  // 更新步骤显示
  elements.steps.forEach((step, index) => {
    step.classList.toggle('active', index + 1 === state.currentStep);
  });

  // 更新进度条
  const progressPercent = (state.currentStep / state.totalSteps) * 100;
  elements.progress.style.width = `${progressPercent}%`;

  // 更新步骤指示器
  elements.currentStepEl.textContent = state.currentStep;

  // 更新按钮状态
  elements.prevBtn.disabled = state.currentStep === 1;

  if (state.currentStep === state.totalSteps) {
    elements.nextBtn.style.display = 'none';
    elements.submitBtn.style.display = 'block';
  } else {
    elements.nextBtn.style.display = 'block';
    elements.submitBtn.style.display = 'none';
  }
}

// 上一步
function prevStep() {
  if (state.currentStep > 1) {
    state.currentStep--;
    updateUI();
  }
}

// 下一步
function nextStep() {
  // 验证第一步（必填）
  if (state.currentStep === 1) {
    const chineseName = document.getElementById('chineseName').value.trim();
    if (!chineseName) {
      alert('请输入你的中文名');
      return;
    }
    if (chineseName.length > 10) {
      alert('中文名不能超过10个字符');
      return;
    }
  }

  if (state.currentStep < state.totalSteps) {
    state.currentStep++;
    updateUI();
  }
}

// 更新字符计数
function updateCharCount() {
  elements.charCount.textContent = elements.extra.value.length;
}

// 收集表单数据
function collectFormData() {
  const formData = new FormData(elements.form);

  // 收集多选的爱好
  const hobbies = [];
  document.querySelectorAll('input[name="hobbies"]:checked').forEach(cb => {
    hobbies.push(cb.value);
  });

  return {
    chineseName: formData.get('chineseName')?.trim(),
    gender: formData.get('gender'),
    ageGroup: formData.get('ageGroup'),
    hobbies: hobbies,
    mbti: formData.get('mbti'),
    zodiac: formData.get('zodiac'),
    style: formData.get('style'),
    extra: formData.get('extra')?.trim()
  };
}

// 提交表单
async function submitForm() {
  const data = collectFormData();

  // 隐藏表单，显示加载
  elements.form.style.display = 'none';
  document.querySelector('.nav-buttons').style.display = 'none';
  document.querySelector('.progress-bar').style.display = 'none';
  document.querySelector('.step-indicator').style.display = 'none';
  elements.loading.style.display = 'block';

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || '生成失败');
    }

    // 显示结果
    elements.loading.style.display = 'none';
    elements.resultSection.style.display = 'block';
    elements.resultContent.innerHTML = formatResult(result.result);

  } catch (error) {
    elements.loading.style.display = 'none';
    alert('生成失败：' + error.message);
    restart();
  }
}

// 格式化结果（简单的Markdown转HTML）
function formatResult(text) {
  if (!text) return '暂无结果';

  return text
    // 处理标题
    .replace(/^### (.+)$/gm, '<h4>$1</h4>')
    .replace(/^## (.+)$/gm, '<h3>$1</h3>')
    .replace(/^# (.+)$/gm, '<h3>$1</h3>')
    // 处理粗体
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // 处理斜体
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // 处理换行
    .replace(/\n/g, '<br>');
}

// 重新开始
function restart() {
  state.currentStep = 1;
  elements.form.reset();
  elements.form.style.display = 'block';
  document.querySelector('.nav-buttons').style.display = 'flex';
  document.querySelector('.progress-bar').style.display = 'block';
  document.querySelector('.step-indicator').style.display = 'block';
  elements.resultSection.style.display = 'none';
  elements.loading.style.display = 'none';
  elements.charCount.textContent = '0';
  updateUI();
}

// 启动应用
init();
