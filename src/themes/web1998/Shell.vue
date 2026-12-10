<script setup lang="ts">
import { Globe2, Star, Minus, Square, X } from 'lucide-vue-next'
import PluginOutlet from '../../core/PluginOutlet.vue'
</script>
<template>
  <div class="retro-desktop">
    <div class="retro-desktop-caption">KusOS / PERSONAL HOMEPAGE / EST. 1998</div>
    <div class="retro-window">
      <div class="retro-titlebar"><span><Globe2 :size="17" />我的网络空间 - KusOS Navigator</span><div class="window-controls" aria-hidden="true"><span><Minus :size="12" /></span><span><Square :size="11" /></span><span><X :size="12" /></span></div></div>
      <div class="retro-menubar"><span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏夹(A)</span><span>帮助(H)</span></div>
      <div class="retro-address"><span>地址(D)</span><div><Globe2 :size="15" /><span>kusos://我的网络空间/笔记</span></div><span class="retro-online">已连接</span></div>
      <header class="retro-masthead"><div class="retro-brand"><Globe2 :size="43" :stroke-width="1.3" /><div><strong>我的网络空间<span>★</span></strong><p>Welcome to my homepage · 记录生活，收藏灵感</p></div></div><slot name="theme-switch" /></header>
      <div class="retro-welcome"><Star :size="14" /><span>欢迎光临！这里是我的网上小天地。无论来到哪个年代，写下的灵感都不会丢失。</span><Star :size="14" /></div>
      <nav class="retro-navigation" aria-label="主页导航"><PluginOutlet region="navigation" /></nav>
      <div class="retro-tools"><span class="retro-search-label">站内搜索：</span><PluginOutlet region="search" /><div class="retro-tools-spacer"></div><PluginOutlet region="actions" /></div>
      <div class="retro-workspace"><section class="collection-panel" aria-label="笔记列表"><PluginOutlet region="collection" /></section><section class="editor-panel" aria-label="编辑笔记"><PluginOutlet region="content" /></section></div>
      <footer class="retro-footer"><span>★ 本站用心建设中 ★</span><span>最佳浏览体验：一颗好奇的心</span><span class="visitor-count">灵感无期限</span></footer>
      <div class="retro-status"><PluginOutlet region="status" /></div>
    </div>
    <div class="retro-desktop-footer">Made with curiosity. Since 1998.<span>同一份笔记 · 不同的时光</span></div>
  </div>
</template>
