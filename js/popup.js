const API_BASE = 'https://localhost:9000';

async function localCheck(query) {
  const response = await window.IMDBUtils.callApi(query);
  addResultDiv(response);
}

function getCookies() {
  const apiUrl = `${API_BASE}/api/115CookieGet/`;
  chrome.runtime.sendMessage({ type: 'getCookies', apiUrl }, (response) => {
    if (response && response.success) {
      addResultDiv(response.data);
    } else {
      addResultDiv('ERROR: ' + (response?.error || '获取失败'));
    }
  });
}

function putCookies() {
  const apiUrl = `${API_BASE}/api/115CookiePut/`;
  chrome.runtime.sendMessage({ type: 'putCookies', apiUrl }, (response) => {
    if (response && response.success) {
      try {
        const cookies = window.IMDBUtils.parseCookieString(response.data);
        const { successCount, failCount } = window.IMDBUtils.injectCookies(cookies);
        addResultDiv('Cookie注入完成\n成功: ' + successCount + ' / 失败: ' + failCount);
      } catch (e) {
        addResultDiv('ERROR: ' + e.message);
      }
    } else {
      addResultDiv('ERROR: ' + (response?.error || '获取Cookie失败'));
    }
  });
}

function runCommand() {
  let port;
  try {
    port = chrome.runtime.connectNative('com.google.chrome.imdblocalcheck');

    port.onMessage.addListener((response) => {
      addResultDiv('Native Response: ' + JSON.stringify(response));
    });

    port.onDisconnect.addListener(() => {
      if (chrome.runtime.lastError) {
        addResultDiv('ERROR: ' + chrome.runtime.lastError.message);
      } else {
        addResultDiv('Native connection closed');
      }
    });

    port.postMessage({ type: 'run' });
    addResultDiv('Command sent to native application');
  } catch (e) {
    addResultDiv('ERROR: ' + e.message);
  }
}

function addResultDiv(response) {
  const resultContent = document.getElementById('resultContent');
  resultContent.innerHTML = '';

  if (response === 'ERROR') {
    const errorMsg = document.createElement('div');
    errorMsg.className = 'error';
    errorMsg.textContent = '查询失败，请稍后重试';
    resultContent.appendChild(errorMsg);
  } else if (response === 'ALL') {
    const msg = document.createElement('div');
    msg.className = 'all';
    msg.textContent = '未找到相关资源';
    resultContent.appendChild(msg);
  } else {
    const lines = response.split('\n').filter(link => link.trim());
    if (lines.length > 0) {
      lines.forEach(line => {
        const trimmedLine = line.trim();
        if (trimmedLine.startsWith('http://') || trimmedLine.startsWith('https://')) {
          const a = document.createElement('a');
          a.href = trimmedLine;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = trimmedLine;
          resultContent.appendChild(a);
        } else {
          const p = document.createElement('div');
          p.textContent = trimmedLine;
          resultContent.appendChild(p);
        }
      });
    } else {
      const p = document.createElement('div');
      p.textContent = response;
      resultContent.appendChild(p);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const getCookiesBtn = document.getElementById('getCookiesBtn');
  const putCookiesBtn = document.getElementById('putCookiesBtn');
  const runCommandBtn = document.getElementById('runCommandBtn');

  searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) {
      localCheck(query);
    }
  });

  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const query = searchInput.value.trim();
      if (query) {
        localCheck(query);
      }
    }
  });

  getCookiesBtn.addEventListener('click', getCookies);
  putCookiesBtn.addEventListener('click', putCookies);
  runCommandBtn.addEventListener('click', runCommand);
});