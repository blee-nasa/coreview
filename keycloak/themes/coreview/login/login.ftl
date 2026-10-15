<#import "template.ftl" as layout>
<@layout.registrationLayout; section>
  <#if section = "form">
    <form id="kc-form-login" action="${url.loginAction}" method="post" class="form">
      <h1 class="heading">Sign in</h1>
      <div class="field">
        <div class="label-row">
          <label for="username">Email</label>
          <a href="${properties.spaUrl}/sign-up">Sign up</a>
        </div>
        <input id="username" class="input" name="username" type="email" value="${(login.username!'')}" autofocus autocomplete="username">
      </div>
      <div class="field">
        <div class="label-row">
          <label for="password">Password</label>
          <a href="${properties.spaUrl}/forgot-password">Forgot password?</a>
        </div>
        <input id="password" class="input" name="password" type="password" autocomplete="current-password">
      </div>
      <div class="actions">
        <a href="${properties.spaUrl}">Legacy Sign In</a>
        <input type="hidden" id="id-hidden-input" name="credentialId" <#if auth.selectedCredential?has_content>value="${auth.selectedCredential}"</#if>>
        <button class="button" type="submit" disabled>Sign in</button>
      </div>
    </form>
  </#if>
</@layout.registrationLayout>
