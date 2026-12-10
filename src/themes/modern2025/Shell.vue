<script setup lang="ts">
import { Sparkles, Layers, PanelLeft, NotebookPen, Clock3 } from 'lucide-vue-next'
import PluginOutlet from '../../core/PluginOutlet.vue'
</script>
<template>
  <div class="modern-shell">
    <aside class="modern-sidebar">
      <a href="#" class="brand" aria-label="KusOS 工作台"><span class="brand-mark"><Layers :size="23" /></span><span>KusOS<span class="brand-sub">PERSONAL SPACE</span></span></a>
      <PluginOutlet region="navigation" />
      <div class="sidebar-bottom"><div class="time-capsule"><Clock3 :size="21" /><strong>界面穿越，灵感不变。</strong><p>试着切换年代，<br />继续刚才的那个想法。</p></div><div class="profile"><span class="avatar">K</span><div><strong>我的个人空间</strong><span>只属于你的数字角落</span></div></div></div>
    </aside>
    <section class="modern-main">
      <header class="modern-topbar"><div class="topbar-location"><PanelLeft :size="18" /><span>工作台</span><span class="topbar-slash">/</span><strong>笔记</strong></div><slot name="theme-switch" /></header>
      <div class="modern-content">
        <div class="welcome-row"><div><div class="eyebrow"><Sparkles :size="13" /> A LITTLE SPACE FOR YOUR IDEAS</div><h1>让想法，慢慢生长<span>。</span></h1><p>记录此刻的灵感，连接不同时代的自己。</p></div><div class="welcome-symbol" aria-hidden="true"><NotebookPen :size="47" :stroke-width="1.15" /></div></div>
        <div class="workspace-toolbar"><div class="workspace-title">我的笔记<span>YOUR NOTEBOOK</span></div><div class="toolbar-search"><PluginOutlet region="search" /></div><PluginOutlet region="actions" /></div>
        <div class="modern-workspace"><section class="collection-panel" aria-label="笔记列表"><PluginOutlet region="collection" /></section><section class="editor-panel" aria-label="编辑笔记"><PluginOutlet region="content" /></section></div>
        <footer class="modern-status"><PluginOutlet region="status" /></footer>
      </div>
    </section>
  </div>
</template>
