<script>
	// import { page } from '$app/stores';
  import { goto } from '$app/navigation';

  // 出现错误时，返回首页
  goto('/');

  // 不显示错误消息，因为这不是一个网页应用
</script>

<!-- <h1>{$page.status} {$page.error?.message}</h1>
<h5>哎呀，出了点问题。</h5>
<a href="/">返回首页</a> -->