<script lang="ts">
	import { fly, fade } from 'svelte/transition';
	import Question from './question.svelte';
	import * as Tooltip from "$lib/components/ui/tooltip";
	import FileTypeIcon from "$lib/components/ui/FileTypeIcon.svelte";
	import PopoverIcon from '../ui/popoverIcon.svelte';
	import { invoke } from '@tauri-apps/api/core';
	import { trackEvent } from '@aptabase/web';
	import { onMount } from 'svelte';
	let showResults = false;
	let showStats = false;
	let currentQuestionIndex = 0;
	let dbStats: DBStat[] = [];
  let docStats: DBStat[] = [];
	let totalDocs = 0;
	let statPercentage: DBStat[] = [];
	let officePDFCount = 0;
  let allDocCount = 0;
	const officePDFTypes = ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf'];
	const allDocTypes = [...officePDFTypes, 'pages', 'numbers', 'key', 'txt', 'md', 'csv'];

	function resetVars() {
		dbStats = [];
		totalDocs = 0;
		statPercentage = [];
		officePDFCount = 0;
	}

	// @ts-ignore
	function handleUpdate(event) {
		questions[currentQuestionIndex].answer = event.detail;
		nextQuestion();
	}

	function nextQuestion() {
		if (currentQuestionIndex < questions.length - 1) {
			currentQuestionIndex += 1;
		} else {
			showResults = true;
			if (dbStats === undefined || dbStats.length === 0) {
				resetVars();
				invoke('get_db_stats').then((res) => {
          //@ts-ignore
          dbStats = res;
					totalDocs = dbStats.reduce((acc, curr) => acc + curr.count, 0);
          // those items from dbStats where file_type is in allDocTypes
          docStats = dbStats.filter((stat) => allDocTypes.indexOf(stat.file_type) > -1);
					dbStats.map((stat) => {
						if (officePDFTypes.indexOf(stat.file_type) > -1) {
							officePDFCount += stat.count;
						}
            if (allDocTypes.indexOf(stat.file_type) > -1) {
              allDocCount += stat.count;
              statPercentage.push({
                file_type: stat.file_type,
                count: Math.round((100 * stat.count) / totalDocs)
              });
            }
					});
          let sumStatPercentages = statPercentage.reduce((acc, curr) => acc + curr.count, 0);
          statPercentage.push({
            file_type: 'other',
            count: 100 - sumStatPercentages
          });
          docStats.push({
            file_type: 'other',
            count: totalDocs - allDocCount
          });
					showStats = true;
					setTimeout(() => {
						document
							.getElementsByClassName('progress-stacked')[0]
							.classList.remove('disable-pointer-events');
					}, 3000);
					console.log(statPercentage);
				});
			}
		}
	}

	let questions = [
		{
			question:
				"猜猜看：您的电脑上大约有多少个文档？",
			description: 'PromptBee 可以在不到1秒的时间内搜索超过30,000个文档！',
			type: 'single-select',
			options: ['少于500个', '大约1000个', '至少5000个', '超过10,000个'],
			answer: ''
		},
		{
			question:
				'很好。最后一个问题：您认为您的文件中有多少百分比是Office文档（Word、Excel、PowerPoint）和PDF？',
			description: 'PromptBee 可以搜索文档内部的文本，甚至是PDF内部的文本！',
			type: 'range',
			options: [],
			answer: 0
		}
	];

	onMount(() => {
		trackEvent('onboarding:game:start');
	});
</script>

<div in:fly={{ delay: 200, y: 100 }}>
	{#if showResults}
		<div in:fade={{ delay: 200, duration: 1000 }}>
			<h3>结果</h3>
			<p>
				您说您有<strong
					>{String(questions[0].answer).toLowerCase()}文档</strong
				>，其中<strong>{questions[1].answer}%</strong>是Word、Excel、PowerPoint或PDF文件。
			</p>
			<p>结果是...</p>
			<div in:fade={{ delay: 1000, duration: 1500 }}>
				{#if showStats}
					<p>
						您的电脑上有超过<span class="underline underline-offset-4 decoration-2 decoration-purple">{totalDocs}个文档</span>！其中，
						<span class="underline underline-offset-4 decoration-2 decoration-purple">{Math.round((100 * officePDFCount) / totalDocs)}%</span>是MS Office文档
						或PDF文件。
					</p>
					<p>这是您的<strong>独特文档档案：</strong></p>
					<!-- <div class="progress-stacked my-2 disable-pointer-events">
						{#each docStats as stat, index}
							<div
								class="progress"
								role="progressbar"
								aria-label="One"
								aria-valuenow="10"
								aria-valuemin="0"
								aria-valuemax="100"
								style={`width: ${statPercentage[index].count}%`}
							>
								<div
									class="progress-bar"
									style={stat.file_type === "other"
										? `background-color: #E15554;`
										: `background-color: var(--${stat.file_type}-icon);`}
								>
									<PopoverIcon
										icon={stat.file_type === "other"
                    ? 'jpg'
                    : stat.file_type
                    }
										filetypeicon={true}
										title={`${stat.count} ${stat.file_type} files`}
									/>
								</div>
							</div>
						{/each}
					</div> -->
					<div class="flex overflow-hidden w-90 mx-auto rounded my-8">
						{#each docStats as stat, index}
							<div style={`width: ${statPercentage[index].count}%`} class="bar-segment">
								<Tooltip.Root>
									<Tooltip.Trigger 
										id={`${stat.file_type}-segment`}
										class="text-white text-center w-full"
										style={stat.file_type === "other"
											? `background-color: #E15554;`
											: `background-color: var(--${stat.file_type}-icon);`}
									>
										<FileTypeIcon filetype={stat.file_type === "other" ? 'other-file-folder' : stat.file_type} color={false}/>
									</Tooltip.Trigger>
									<Tooltip.Content>{`${stat.count}个 ${stat.file_type} 文件 (${statPercentage[index].count}%)`}</Tooltip.Content>
								</Tooltip.Root>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{:else}
		<h3>您对自己的工作空间了解多少？</h3>
		<Question question={questions[currentQuestionIndex]} on:update={handleUpdate} />
	{/if}
</div>

<style>
	.disable-pointer-events {
		pointer-events: none;
	}
</style>
