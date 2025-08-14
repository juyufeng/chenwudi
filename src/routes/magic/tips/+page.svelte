<script lang="ts">
  import { onMount } from "svelte";
  import { fade } from "svelte/transition";
  
  import { isMac } from '$lib/stores';

  onMount(() => {
  })

</script>

<div class="flex flex-col" in:fade={{ delay: 0, duration: 500 }}>
  <h3 class="text-lg font-semibold leading-none tracking-tight">技巧与快捷键</h3>
  <p class="text-sm text-muted-foreground">学习如何充分利用 PromptBee</p>
</div>
<div class="p-4 w-full items-center justify-center rounded-lg border border-dashed shadow-sm text-sm">
  <h5>键盘快捷键</h5>
  <ul class="list-disc">
    <li>在任何地方按 <code>{$isMac ? "⎇" : "Alt"} + Space</code> 显示/隐藏应用</li>
    <li>在应用中，按 <code>{$isMac ? "⌘" : "Ctrl"} + F 或 K</code> 跳转到搜索栏</li>
    <li>在选中的行上按 <code>Enter</code> 打开文档</li>
    <li>在选中的行上按 <code>O</code> 打开包含该文档的文件夹</li>
    {#if $isMac}
      <li>在选中的行上按 <code>Space</code> 快速预览文档</li>
    {/if}
    <li>使用 <code>↑ ↓</code> 方向键在搜索结果间移动</li>
  </ul>

  <h5>保持 PromptBee 更新</h5>
  <p>PromptBee 会自动扫描您计算机上的数据。您可以随时点击顶部的 <code><i class="bi bi-arrow-repeat"></i></code> 按钮手动运行扫描。</p>
  <p>默认情况下，PromptBee 扫描您的文档、下载和桌面文件夹中的文件。您可以在<a href="/settings" class="purple">设置</a>中使用 <code>添加文档</code> 选项添加更多文档供 PromptBee 搜索。</p>
  <p>通过在设置中将特定文件或完整文件夹添加到 <code>忽略列表</code> 来忽略它们。您也可以右键点击搜索结果来忽略它。</p>

  <h5>包含/排除搜索</h5>
  <ul class="list-disc">
    <li>使用文件类型过滤器或直接在搜索中输入（如 <code>发票 pdf</code>）</li>
    <li>在关键词周围加引号以搜索确切短语（如 <code>"年度报告"</code>）</li>
    <li>在关键词前加连字符以从搜索中排除它（如 <code>"年度报告" -2022 -pdf</code>）</li>
  </ul>

  <h5>使用时间搜索</h5>
  <p>使用日期范围过滤器或直接在搜索中提及您要查找的日期/时间段。例如：</p>
  <ul class="list-disc">
    <li><code><strong>上个月</strong> pdf 发票</code></li>
    <li><code>年度报告 ppt <strong>今年</strong></code></li>
    <li><code><strong>2023年第二季度到第三季度</strong> 零售报告 xlsx</code></li>
    <li><code>初步发现 <strong>从2017年到2022年</strong></code></li>
    <li><code>简历 docx <strong>从2020年3月2日到8月15日</strong> -pdf</code></li>
    <li><code>范围研究 <strong>2015年2月14日到8月10日</strong></code></li>
  </ul>
  <p>如果您想将短语用作搜索关键词而不是时间，只需将其用引号括起来，如：<code>发票 "2022年3月"</code></p>
</div>