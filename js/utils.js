(function(window) {
  const API_BASE = 'http://localhost:9000';

  function callApi(query) {
    const apiUrl = `${API_BASE}/api/localCheckForExt/${encodeURIComponent(query)}`;
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ type: 'callAPI', apiUrl }, (response) => {
        if (response && response.success) {
          resolve(response.data);
        } else {
          resolve('ERROR');
        }
      });
    });
  }

  function getSelectionParameters(selection) {
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    return {
      top: rect.top + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
      height: rect.height,
      text: selection.toString().trim()
    };
  }

  function parseCookieString(cookieString) {
    return cookieString.split(';')
      .map(c => c.trim())
      .filter(c => c)
      .map(cookieStr => {
        const [name, ...rest] = cookieStr.split('=');
        return {
          name: name.trim(),
          value: rest.join('=').trim()
        };
      })
      .filter(c => c.name && c.value);
  }

  function injectCookies(cookies) {
    let successCount = 0;
    let failCount = 0;

    cookies.forEach(cookie => {
      chrome.cookies.set({
        url: 'https://www.115.com',
        name: cookie.name,
        value: cookie.value,
        domain: '.115.com',
        path: '/',
        secure: true,
        httpOnly: true,
        sameSite: 'no_restriction'
      }, (result) => {
        if (result) {
          successCount++;
        } else {
          failCount++;
        }
      });
    });

    return { successCount, failCount };
  }

  window.IMDBUtils = {
    callApi,
    getSelectionParameters,
    parseCookieString,
    injectCookies
  };
})(window);