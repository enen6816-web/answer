// Vercel Serverless Function for API proxying
module.exports = async (req, res) => {
  // 设置CORS头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  // 处理OPTIONS预检请求
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  try {
    // 实际的后端API地址
    const targetUrl = 'http://localhost:8005/api/chat';
    
    // 转发请求到目标API
    const fetch = require('node-fetch');
    
    // 发送请求并设置超时
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(req.body || {}),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    // 获取响应数据
    const data = await response.json();
    
    // 返回代理的响应
    res.status(response.status).json(data);
  } catch (error) {
    console.error('API代理错误:', error);
    
    // 根据错误类型返回不同的响应
    if (error.name === 'AbortError') {
      res.status(504).json({
        response: '请求超时，请稍后再试',
        error: 'Request timeout'
      });
    } else {
      res.status(200).json({
        response: '智能助手暂时无法连接，请确保后端服务正在运行。这是一个模拟回复。',
        is_mock: true
      });
    }
  }
};