document.getElementById('generator').addEventListener('submit', event => {
  event.preventDefault();
  const status=document.getElementById('status');
  const output=document.getElementById('code');
  output.value='';
  try {
    const url=new URL(document.getElementById('origin').value);
    if(url.protocol!=='https:' || url.username || url.password || url.pathname!=='/' || url.search || url.hash) throw new Error('origin');
    const language=document.getElementById('language').value;
    const frame=document.createElement('iframe');
    frame.src=`${url.origin}/tools/one-time-password/embed/?lang=${language}`;
    frame.title='Share a secret with 1pwd';frame.width='100%';frame.height='1000';
    frame.loading='lazy';frame.referrerPolicy='no-referrer';
    frame.setAttribute('sandbox','allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    frame.setAttribute('allow','clipboard-write');
    frame.style.cssText='border:0; max-width:720px; display:block; margin-inline:auto';
    output.value=frame.outerHTML;status.textContent='Code ready. Copy it into an HTML block on your website.';
    output.focus();output.select();
  } catch { status.textContent='Enter a valid HTTPS origin without a path, query or fragment.'; }
});
