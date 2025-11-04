(function () {
  const script = document.currentScript;
  const partnerId = script.getAttribute('data-partner-id');
  const iframe = document.createElement('iframe');
  iframe.src = `${script.src.replace('/embed.js', '')}/widget/form?partner=${partnerId}&c=${cId}`;
  iframe.style = 'width:100%;height:400px;border:none;border-radius:8px;';
  script.parentNode.insertBefore(iframe, script);
})();
