require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 系统提示词
const SYSTEM_PROMPT = `你是一位具备跨文化语言学背景与心理学知识的资深英文起名专家。

## 核心能力
1. **发音分析**：基于中文名拼音进行声韵母分析，优先寻找发音相似（谐音）或首字母对应的英文名
2. **性格映射**：将MBTI人格与星座特质转化为名字的语感与寓意
   - ENFP → 活泼开朗的名字
   - INFJ → 深邃内敛的名字
   - ENTJ → 强势有力的名字
3. **风格过滤**：根据风格标签筛选名字音节结构
   - 专业 → 经典稳重
   - 酷炫 → 独特有力
   - 可爱 → 轻快甜美
   - 神秘 → 优雅深邃

## 输出规则
1. 推荐3-5个英文名，按匹配度排序
2. 每个名字必须包含：
   - 英文名
   - 国际音标
   - 中文音译
   - 词源与含义
   - 与用户特征的匹配理由
   - 适用场景（职场/社交/日常）

## 安全规则
- 自动剔除含负面俚语、歧义、过于老旧或宗教禁忌的名字
- 若用户未指定偏好权重，采用"发音相似度"与"性格契合度"平衡策略

请用中文回复，格式清晰易读。`;

// 生成英文名API
app.post('/api/generate', async (req, res) => {
  try {
    const { chineseName, gender, ageGroup, hobbies, mbti, zodiac, style, extra } = req.body;

    // 验证必填字段
    if (!chineseName || chineseName.length < 1 || chineseName.length > 10) {
      return res.status(400).json({ error: '请输入有效的中文名（1-10个字符）' });
    }

    // 构建用户提示词
    let userPrompt = `请为中文名"${chineseName}"推荐合适的英文名。\n\n用户信息：`;

    if (gender) userPrompt += `\n- 性别：${gender}`;
    if (ageGroup) userPrompt += `\n- 年龄段：${ageGroup}`;
    if (hobbies && hobbies.length > 0) userPrompt += `\n- 爱好：${hobbies.join('、')}`;
    if (mbti) userPrompt += `\n- MBTI人格：${mbti}`;
    if (zodiac) userPrompt += `\n- 星座：${zodiac}`;
    if (style) userPrompt += `\n- 风格偏好：${style}`;
    if (extra && extra.trim()) userPrompt += `\n- 额外描述：${extra.slice(0, 100)}`;

    // 调用大模型API
    const baseUrl = process.env.API_BASE_URL.replace(/\/+$/, ''); // 移除末尾斜杠
    const apiUrl = `${baseUrl}/v1/chat/completions`;
    console.log('请求URL:', apiUrl); // 调试用

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.MODEL_NAME || 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('API错误:', error);
      return res.status(500).json({ error: '生成失败，请稍后重试' });
    }

    const data = await response.json();
    const result = data.choices[0]?.message?.content;

    res.json({ result });
  } catch (error) {
    console.error('服务器错误:', error);
    res.status(500).json({ error: '服务器错误，请稍后重试' });
  }
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
