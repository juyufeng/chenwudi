<script lang="ts">
  import { Root, Trigger, Value, Content, Item } from "$lib/components/ui/select";
	import { Label } from "$lib/components/ui/label/index.js";
	import { resultsPerPage } from '$lib/stores';

	let selectedLocationOption = { value: $resultsPerPage, label: $resultsPerPage.toString() };
</script>

<div class="flex flex-col w-full">
	<Label class="mb-2 font-medium">Results Per Page</Label>
	<Root bind:selected={selectedLocationOption} onSelectedChange={(v) => v?.value ? $resultsPerPage = v.value : '' }>
	<Trigger class="">
		<Value placeholder="25" />
	</Trigger>
	<Content>
		<Item value="25">10</Item>
		<Item value="25">25</Item>
		<Item value="25">50</Item>
		<Item value="25">100</Item>
	</Content>
</Root>
</div>