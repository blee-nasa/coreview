<#macro registrationLayout bodyClass="" displayInfo=false displayMessage=true displayRequiredFields=false>
<!DOCTYPE html>
<html lang="${(locale.currentLanguageTag)!'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${msg("loginTitle",(realm.displayName!''))}</title>
  <#if properties.styles?has_content>
    <#list properties.styles?split(' ') as style>
      <link href="${url.resourcesPath}/${style}" rel="stylesheet" />
    </#list>
  </#if>
  <#if properties.scripts?has_content>
    <#list properties.scripts?split(' ') as script>
      <script src="${url.resourcesPath}/${script}" defer></script>
    </#list>
  </#if>
</head>
<body>
  <header class="app-bar">CoReview · ${properties.branchNameShort}</header>
  <main class="main">
    <#nested "form">
  </main>
  <#if displayMessage && message?has_content && (message.type != 'warning' || !isAppInitiatedAction??)>
    <div class="toast-stack">
      <div class="toast toast-${message.type}" role="alert">
        <div class="toast-body">${kcSanitize(message.summary)?no_esc}</div>
        <button type="button" class="toast-close" aria-label="Close" onclick="this.closest('.toast-stack').remove()">&#x2715;</button>
      </div>
    </div>
  </#if>
  <footer class="footer">
    <img class="meatball" src="${url.resourcesPath}/img/nasa-meatball.svg" alt="NASA">
    <div class="metadata">
      <span>NASA Responsible Official: <strong>${properties.responsibleOfficial}</strong></span>
      <span>${properties.branchName}</span>
      <span>CoReview · Version: ${properties.version} · ${properties.buildDate}</span>
    </div>
    <div class="changelog"><a href="${properties.spaUrl}/changelog">Change Log</a></div>
  </footer>
</body>
</html>
</#macro>
