const TIMEOUT_MS = 10000;

function callApi(url) {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error('Request timeout'));
    }, TIMEOUT_MS);

    fetch(url)
      .then(response => {
        clearTimeout(timeoutId);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.text();
      })
      .then(data => resolve(data))
      .catch(error => {
        clearTimeout(timeoutId);
        reject(error);
      });
  });
}

function getCookieValue(cookies, name) {
  const cookie = cookies.find(c => c.name === name);
  return cookie ? cookie.value : '';
}

async function handleGetCookies(apiUrl) {
  try {
    const cookies = await chrome.cookies.getAll({ domain: '.115.com' });
    const requiredCookies = ['USERSESSIONID', 'UID', 'SEID', 'acw_tc', 'CID'];
    const cookieString = requiredCookies
      .map(name => `${name}=${getCookieValue(cookies, name)}`)
      .join(';');

    if (!apiUrl.includes('?')) {
      apiUrl += '?';
    } else {
      apiUrl += '&';
    }
    apiUrl += `cookies=${cookieString}`;

    const result = await callApi(apiUrl);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function handlePutCookies(apiUrl) {
  try {
    const result = await callApi(apiUrl);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function handleCallAPI(apiUrl) {
  try {
    const result = await callApi(apiUrl);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const { type, apiUrl } = request;

  if (!type || !apiUrl) {
    sendResponse({ success: false, error: 'Invalid request parameters' });
    return false;
  }

  (async () => {
    let response;
    switch (type) {
      case 'callAPI':
        response = await handleCallAPI(apiUrl);
        break;
      case 'getCookies':
        response = await handleGetCookies(apiUrl);
        break;
      case 'putCookies':
        response = await handlePutCookies(apiUrl);
        break;
      default:
        response = { success: false, error: `Unknown message type: ${type}` };
    }
    sendResponse(response);
  })();

  return true;
});