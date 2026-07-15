const IMDB_LOCAL_CHECK_BUTTON_ID = 'imdb-local-check-btn';
const IMDB_LOCAL_CHECK_RESULT_ID = 'imdb-local-check-result';
const IMDB_LOCAL_CHECK_SEARCH_ID = 'imdb-local-check-search';
let buttonAddedTime = 0;

function addButton(params) {
  removeButton();

    const button = document.createElement('div');
    button.id = IMDB_LOCAL_CHECK_BUTTON_ID;
    button.className = 'imdb-local-check-btn';

    const icon = document.createElement('img');
    icon.src = chrome.runtime.getURL('img/icon.png');
    icon.alt = 'IMDB Local Check';
    icon.style.width = '20px';
    icon.style.height = '20px';
    icon.style.borderRadius = '50%';

    button.appendChild(icon);

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    let buttonTop = params.top + params.height + 8;
    let buttonLeft = params.left + params.width / 2 - 16;

    if (buttonTop + 32 > screenHeight) {
      buttonTop = params.top - 40;
    }

    if (buttonLeft + 32 > screenWidth) {
      buttonLeft = screenWidth - 40;
    }

    if (buttonLeft < 0) {
      buttonLeft = 8;
    }

    button.style.position = 'fixed';
    button.style.top = buttonTop + 'px';
    button.style.left = buttonLeft + 'px';
    button.style.width = '32px';
    button.style.height = '32px';
    button.style.background = '#4CAF50';
    button.style.borderRadius = '50%';
    button.style.cursor = 'pointer';
    button.style.zIndex = '999999';
    button.style.display = 'flex';
    button.style.alignItems = 'center';
    button.style.justifyContent = 'center';
    button.style.boxShadow = '0 4px 15px rgba(0,0,0,0.3)';
    button.style.border = '2px solid #fff';
    button.style.opacity = '1';
    button.style.visibility = 'visible';
    button.style.pointerEvents = 'auto';

    button.addEventListener('click', (e) => {
      e.stopPropagation();
      showPopup(params);
    });

    document.body.appendChild(button);

    buttonAddedTime = Date.now();
  
}

function removeButton() {
  const button = document.getElementById(IMDB_LOCAL_CHECK_BUTTON_ID);
  if (button) {
    button.remove();
  }

  const result = document.getElementById(IMDB_LOCAL_CHECK_RESULT_ID);
  if (result) {
    result.remove();
  }

  const popup = document.getElementById(IMDB_LOCAL_CHECK_POPUP_ID);
  if (popup) {
    popup.remove();
  }
}

const IMDB_LOCAL_CHECK_POPUP_ID = 'imdb-local-check-popup';

function showPopup(params) {
  removeButton();

    const popup = document.createElement('div');
    popup.id = IMDB_LOCAL_CHECK_POPUP_ID;
    popup.className = 'imdb-local-check-popup';

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    let popupTop = params.top + params.height + 12;
    let popupLeft = params.left;

    if (popupTop + 300 > screenHeight) {
      popupTop = params.top - 310;
    }

    if (popupLeft + 340 > screenWidth) {
      popupLeft = screenWidth - 350;
    }

    if (popupLeft < 0) {
      popupLeft = 8;
    }

    popup.style.position = 'fixed';
    popup.style.top = popupTop + 'px';
    popup.style.left = popupLeft + 'px';
    popup.style.minWidth = '320px';
    popup.style.maxWidth = '400px';
    popup.style.background = '#fff';
    popup.style.borderRadius = '12px';
    popup.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)';
    popup.style.zIndex = '999999';
    popup.style.overflow = 'hidden';
    popup.style.border = '1px solid #eee';
    popup.style.opacity = '1';
    popup.style.visibility = 'visible';
    popup.style.pointerEvents = 'auto';

  const header = document.createElement('div');
  header.className = 'imdb-local-check-popup-header';
  header.innerHTML = '<span>🔍 IMDB Local Check</span>';

  const searchContainer = document.createElement('div');
  searchContainer.className = 'imdb-local-check-popup-search';

  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.className = 'imdb-local-check-popup-input';
  searchInput.value = params.text;
  searchInput.placeholder = '输入搜索关键词...';

  const searchBtn = document.createElement('button');
  searchBtn.className = 'imdb-local-check-popup-search-btn';
  searchBtn.textContent = '搜索';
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

  searchContainer.appendChild(searchInput);
  searchContainer.appendChild(searchBtn);

  const buttonGroup = document.createElement('div');
  buttonGroup.className = 'imdb-local-check-popup-buttons';

  const getCookiesBtn = document.createElement('button');
  getCookiesBtn.className = 'imdb-local-check-popup-btn imdb-local-check-popup-btn-get';
  getCookiesBtn.textContent = 'GetCookies';
  getCookiesBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'getCookies', apiUrl: 'https://localhost:9000/api/115CookieGet/' }, (response) => {
      if (response && response.success) {
        showResult(response.data);
      } else {
        showResult('ERROR: ' + (response?.error || '获取失败'));
      }
    });
  });

  const putCookiesBtn = document.createElement('button');
  putCookiesBtn.className = 'imdb-local-check-popup-btn imdb-local-check-popup-btn-put';
  putCookiesBtn.textContent = 'PutCookies';
  putCookiesBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'putCookies', apiUrl: 'https://localhost:9000/api/115CookiePut/' }, (response) => {
      if (response && response.success) {
        const cookies = window.IMDBUtils.parseCookieString(response.data);
        window.IMDBUtils.injectCookies(cookies);
        showResult('Cookie 注入成功！');
      } else {
        showResult('ERROR: ' + (response?.error || '注入失败'));
      }
    });
  });

  const runCommandBtn = document.createElement('button');
  runCommandBtn.className = 'imdb-local-check-popup-btn imdb-local-check-popup-btn-run';
  runCommandBtn.textContent = 'RunCommand';
  runCommandBtn.addEventListener('click', () => {
    const port = chrome.runtime.connectNative('com.google.chrome.imdblocalcheck');
    port.postMessage({ command: 'run' });
    port.onMessage.addListener((msg) => {
      showResult('命令执行结果: ' + JSON.stringify(msg));
    });
    port.onDisconnect.addListener(() => {
      showResult('连接已断开');
    });
    showResult('正在执行命令...');
  });

  buttonGroup.appendChild(getCookiesBtn);
  buttonGroup.appendChild(putCookiesBtn);
  buttonGroup.appendChild(runCommandBtn);

  const resultContainer = document.createElement('div');
  resultContainer.id = IMDB_LOCAL_CHECK_RESULT_ID;
  resultContainer.className = 'imdb-local-check-popup-result';
  resultContainer.innerHTML = '<div class="imdb-local-check-popup-result-header">结果</div><div class="imdb-local-check-popup-result-content">等待操作...</div>';

  popup.appendChild(header);
  popup.appendChild(searchContainer);
  popup.appendChild(buttonGroup);
  popup.appendChild(resultContainer);

  document.body.appendChild(popup);
}

function showResult(response) {
  const resultContainer = document.getElementById(IMDB_LOCAL_CHECK_RESULT_ID);
  if (!resultContainer) return;

  const content = resultContainer.querySelector('.imdb-local-check-popup-result-content');
  if (!content) return;

  if (response === 'ERROR' || response === 'ALL') {
    content.innerHTML = '<p class="' + (response === 'ERROR' ? 'imdb-local-check-popup-error' : 'imdb-local-check-popup-all') + '">' + 
      (response === 'ERROR' ? '查询失败，请稍后重试' : '未找到相关资源') + '</p>';
  } else if (response.startsWith('ERROR:')) {
    content.innerHTML = '<p class="imdb-local-check-popup-error">' + response + '</p>';
  } else {
    const links = response.split('\n').filter(link => link.trim());
    if (links.length > 0 && links.every(l => l.startsWith('http'))) {
      content.innerHTML = links.map(link => 
        '<a href="' + link.trim() + '" target="_blank" rel="noopener noreferrer" class="imdb-local-check-popup-link">' + link.trim() + '</a>'
      ).join('');
    } else {
      content.innerHTML = '<p class="imdb-local-check-popup-success">' + response + '</p>';
    }
  }
}

async function localCheck(query) {
  const response = await window.IMDBUtils.callApi(query);
  showResult(response);
}

function addResultDiv(response) {
  removeButton();

  const resultDiv = document.createElement('div');
  resultDiv.id = IMDB_LOCAL_CHECK_RESULT_ID;
  resultDiv.className = 'imdb-local-check-result';

  const header = document.createElement('div');
  header.className = 'imdb-local-check-header';

  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.id = IMDB_LOCAL_CHECK_SEARCH_ID;
  searchInput.className = 'imdb-local-check-search-input';
  searchInput.placeholder = '输入搜索关键词...';

  const searchBtn = document.createElement('button');
  searchBtn.className = 'imdb-local-check-search-btn';
  searchBtn.textContent = '搜索';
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

  header.appendChild(searchInput);
  header.appendChild(searchBtn);
  resultDiv.appendChild(header);

  const content = document.createElement('div');
  content.className = 'imdb-local-check-content';

  if (response === 'ERROR' || response === 'ALL') {
    const message = document.createElement('p');
    message.className = response === 'ERROR' ? 'imdb-local-check-error' : 'imdb-local-check-all';
    message.textContent = response === 'ERROR' ? '查询失败，请稍后重试' : '未找到相关资源';
    content.appendChild(message);
  } else {
    const links = response.split('\n').filter(link => link.trim());
    links.forEach(link => {
      const a = document.createElement('a');
      a.href = link.trim();
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = link.trim();
      a.className = 'imdb-local-check-link';
      content.appendChild(a);
    });
  }

  resultDiv.appendChild(content);

  const button = document.getElementById(IMDB_LOCAL_CHECK_BUTTON_ID);
  if (button) {
    const rect = button.getBoundingClientRect();
    resultDiv.style.top = (rect.top + rect.height + 8) + 'px';
    resultDiv.style.left = rect.left + 'px';
  } else {
    resultDiv.style.top = '100px';
    resultDiv.style.left = '100px';
  }

  document.body.appendChild(resultDiv);
}

function handleMouseUp(e) {
  const button = document.getElementById(IMDB_LOCAL_CHECK_BUTTON_ID);
  if (button && button.contains(e.target)) {
    return;
  }

  const selection = window.getSelection();
  const text = selection.toString().trim();

  if (text) {
    if (window.IMDBUtils && window.IMDBUtils.getSelectionParameters) {
      const params = window.IMDBUtils.getSelectionParameters(selection);
      addButton(params);
    } else {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      addButton({
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        height: rect.height,
        text: text
      });
    }
  } else {
    removeButton();
  }
}

function handleClick(e) {
  const button = document.getElementById(IMDB_LOCAL_CHECK_BUTTON_ID);
  const result = document.getElementById(IMDB_LOCAL_CHECK_RESULT_ID);
  const searchInput = document.getElementById(IMDB_LOCAL_CHECK_SEARCH_ID);
  const popup = document.getElementById(IMDB_LOCAL_CHECK_POPUP_ID);

  const now = Date.now();
  const timeSinceButtonAdded = now - buttonAddedTime;
  
  if (timeSinceButtonAdded < 200) {
    return;
  }

  if (button && !button.contains(e.target)) {
    if (result && result.contains(e.target)) {
      return;
    }
    if (popup && popup.contains(e.target)) {
      return;
    }
    removeButton();
  }

  if (result && !result.contains(e.target)) {
    removeButton();
  }

  if (searchInput && !searchInput.contains(e.target) && !result.contains(e.target)) {
    removeButton();
  }
}

document.addEventListener('mouseup', handleMouseUp);
document.addEventListener('click', handleClick);

document.addEventListener('contextmenu', (e) => {
  const button = document.getElementById(IMDB_LOCAL_CHECK_BUTTON_ID);
  if (button) {
    e.preventDefault();
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'PING') {
    sendResponse({ type: 'PONG', message: 'Content script is alive!' });
  }
});